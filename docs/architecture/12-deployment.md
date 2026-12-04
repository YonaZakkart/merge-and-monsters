# Deployment

**Last updated**: 2026-12-01
**Status**: Target — first deployed at v0.3.0
**Related**: ADR 10, `docs/architecture/11-backend-auth-persistence.md`

---

## 1. Topology

One Render Web Service serves both the API and the built client. PostgreSQL runs on Neon (or Render
PostgreSQL as an alternative). This keeps a single origin, first-party cookies, and a persistent Node
process for SSE and webhooks.

```text
Internet
   |
   v
Render Web Service (Hono, Node 22)
   ├── /api/*      -> API routes
   ├── /api/events -> SSE (v0.8)
   └── /*          -> client/dist
   |
   ├──► PostgreSQL (Neon)
   └──► GitHub API
```

---

## 2. Workspace and Build

```text
package.json                 # root scripts
pnpm-workspace.yaml          # client, server, shared
client/                      # Vite + React + Kaplay
server/                      # Hono + Prisma
shared/                      # contracts
docker-compose.yml           # local PostgreSQL
```

Root scripts:

```json
{
  "scripts": {
    "build": "pnpm --filter @mm/client build && pnpm --filter @mm/server build",
    "start": "node server/dist/index.js",
    "typecheck": "pnpm -r typecheck",
    "test": "pnpm -r test",
    "lint": "biome check ."
  }
}
```

- `client` builds to `client/dist`.
- `server` builds to `server/dist` as CommonJS so `@prisma/client` loads correctly.
- Hono uses `serveStatic` for `client/dist` with an SPA fallback for non-`/api` routes.
- Hashed assets get long cache headers; `index.html` gets `no-cache`.

---

## 3. Local Development

```bash
docker compose up -d postgres
pnpm install
pnpm --filter @mm/server prisma migrate dev
pnpm --filter @mm/server dev     # :3000
pnpm --filter @mm/client dev     # :5173, proxies /api -> :3000
```

`vite.config.ts`:

```ts
server: {
  proxy: {
    '/api': 'http://localhost:3000',
  },
}
```

OAuth App callback for local development:

```text
http://localhost:3000/api/auth/callback
```

GitHub allows `localhost` callbacks natively, so the production flow is exercised from day one.

---

## 4. Production Configuration

### Render Web Service

| Setting | Value |
|---------|-------|
| Runtime | Node 22.12.0 (`.node-version`) |
| Build command | `pnpm install --frozen-lockfile && pnpm build` |
| Start command | `pnpm start` |
| Health check | `/api/health` |
| Auto deploy | On `main` only |
| Region | Closest to the database |

### Environment variables

| Variable | Required | Purpose |
|----------|----------|---------|
| `DATABASE_URL` | Yes | PostgreSQL connection string |
| `APP_URL` | Yes | Public origin used for OAuth redirects |
| `GITHUB_CLIENT_ID` | Yes | OAuth App client ID |
| `GITHUB_CLIENT_SECRET` | Yes | OAuth App secret |
| `SESSION_SECRET` | Yes | Session cookie signing |
| `TOKEN_ENCRYPTION_KEY` | Yes | AES-256-GCM key for GitHub tokens |
| `NODE_ENV` | Yes | `production` |
| `PORT` | No | Provided by Render |
| `WEBHOOK_SECRET` | v0.8 | GitHub webhook HMAC secret |
| `SENTRY_DSN` | No | Error reporting |

Secrets are set in the Render dashboard and never committed. `.env.example` documents the names with
placeholder values.

### OAuth App callbacks

```text
http://localhost:3000/api/auth/callback
https://<production-host>/api/auth/callback
```

---

## 5. Database

- Provider: Neon (recommended) or Render PostgreSQL.
- Connection pooling is required; use the pooled connection string for the app and the direct string
  for migrations.
- Migrations run with `prisma migrate deploy` before the new instance serves traffic.
- Backups: daily automated backups plus a manual snapshot before every release that changes schema.
- Migrations follow expand/contract so a rollback can run the previous app version safely.

---

## 6. Release Checklist

1. `pnpm build`, `pnpm typecheck`, `pnpm biome check .`, `pnpm test` pass on `dev`.
2. `prisma migrate deploy` applied to a staging or preview database.
3. Environment variables present and rotated if needed.
4. OAuth callback URLs updated for the new host.
5. Deploy from `main` after the release merge.
6. `/api/health` returns 200 and reports the database as connected.
7. Smoke test: login, load a repository, start a run, close the tab, reopen.
8. Tag `vX.Y.Z` and publish the GitHub Release.
9. Merge `main` back into `dev`.

---

## 7. Observability

| Signal | Tool |
|--------|------|
| HTTP latency and errors | Render metrics plus structured logs |
| Database health | `/api/health` and provider metrics |
| Client errors | Error boundary plus optional Sentry |
| Webhook failures (v0.8) | Logs with delivery IDs and alerts |
| SSE connections (v0.8) | Connection count and reconnect rate |

Logs are JSON with request ID, user ID (hashed where possible), route, status, and duration. Tokens,
cookies, and authorization headers are redacted.

---

## 8. Rollback

1. Redeploy the previous Render commit.
2. If a migration is incompatible, run the documented down migration or restore the pre-release
   snapshot.
3. Verify `/api/health` and the login flow.
4. Record the incident in `docs/gotchas/`.

Expand/contract migrations make the app rollback-safe for one release.

---

## 9. Realtime Readiness (v0.8)

- Render Web Services are persistent Node processes, not serverless functions.
- SSE connections can stay open; configure the proxy timeout and heartbeat.
- If the service scales to multiple instances, add Redis pub/sub for event fan-out.
- Webhooks need a public HTTPS endpoint; Render provides it.
- No cold-start migration is required between v0.3 and v0.8.

---

## 10. Cost and Limits

| Resource | Plan |
|----------|------|
| Render Web Service | Starter or higher for no sleep |
| Neon PostgreSQL | Free tier for development; paid for production |
| GitHub API | 5,000 req/hour per OAuth user, reduced by ETag cache |
| Bandwidth | Static client plus small JSON payloads |

---

## 11. References

- `docs/adr/v0.3.0/10-monorepo-single-origin.md`
- `docs/adr/v0.3.0/12-prisma-postgres.md`
- `docs/architecture/11-backend-auth-persistence.md`
- `docs/architecture/13-realtime-events.md`
