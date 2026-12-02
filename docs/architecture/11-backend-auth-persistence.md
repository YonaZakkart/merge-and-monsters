# Backend, Auth, and Persistence

**Last updated**: 2026-12-01
**Status**: Target — implemented from v0.3.0
**Related**: ADR 10, ADR 11, ADR 12

---

## 1. Purpose

Define the server introduced in v0.3: Hono routes, GitHub OAuth, session handling, ETag caching,
Prisma models, and the persistence layer expanded in v0.6.

---

## 2. Why a Server

The v0.1 client stores a PAT in `sessionStorage` and calls GitHub directly. That has three limits:

1. Anonymous requests are capped at 60 per hour.
2. Tokens live in the browser and private repositories are awkward.
3. There is nowhere to persist progression or receive webhooks.

A small same-origin server solves all three without splitting the deployment.

---

## 3. Server Stack

| Concern | Choice |
|---------|--------|
| Runtime | Node.js 22 |
| Framework | Hono |
| Validation | Zod schemas shared with the client |
| ORM | Prisma |
| Database | PostgreSQL |
| Sessions | Signed HttpOnly cookie backed by a database session |
| Encryption | AES-256-GCM for stored GitHub tokens |
| Logging | Structured JSON with secret redaction |

---

## 4. Route Map

| Method | Route | Auth | Purpose |
|--------|-------|------|---------|
| GET | `/api/health` | No | Liveness and database check |
| GET | `/api/auth/login` | No | Start OAuth with a state cookie |
| GET | `/api/auth/callback` | No | Exchange code, create session |
| POST | `/api/auth/logout` | Session | Revoke session and token |
| GET | `/api/me` | Session | Current user and profile |
| GET | `/api/repos/:owner/:repo/telemetry` | Session | Cached repository snapshot |
| GET | `/api/repos/:owner/:repo/tree` | Session | Cached tree for dungeon generation |
| GET | `/api/progress` | Session | Global progression (v0.6) |
| PUT | `/api/progress` | Session | Persist run results (v0.6) |
| GET | `/api/bestiary` | Session | Bestiary entries (v0.6) |
| GET | `/api/events` | Session | SSE stream (v0.8) |
| POST | `/api/webhooks/github` | HMAC | GitHub webhook intake (v0.8) |
| GET | `/api/card/:login.svg` | No | Public profile card (v1.0) |

---

## 5. OAuth Flow

```text
1. Browser -> GET /api/auth/login
2. Server creates state, sets a short-lived HttpOnly cookie, redirects to GitHub
3. GitHub -> GET /api/auth/callback?code=...&state=...
4. Server verifies state, exchanges code for an access token
5. Server encrypts the token, stores it on the user record
6. Server creates a session row and sets an HttpOnly session cookie
7. Browser -> GET /api/me, then loads the game
```

Rules:

- The OAuth App registers both callback URLs:
  - `http://localhost:3000/api/auth/callback`
  - `https://<production-host>/api/auth/callback`
- The redirect URI is derived from `APP_URL`, never from the request host.
- The state cookie is single-use, `HttpOnly`, `SameSite=Lax`, and expires in 10 minutes.
- Session cookies are `HttpOnly`, `Secure` in production, `SameSite=Lax`, and rotated on login.
- Tokens are encrypted with `TOKEN_ENCRYPTION_KEY`; the key is never logged.
- Tokens are never sent to the client. The client only sees the user profile.
- Logout deletes the session and optionally revokes the GitHub token.

---

## 6. ETag Cache

```text
GET /api/repos/:owner/:repo/telemetry
  -> look up github_cache by (userId, url)
  -> if etag exists, send If-None-Match
  -> 304: return cached payload
  -> 200: store payload + etag + fetchedAt, return payload
  -> 403 rate limit: return a typed error and let the client offer Sandbox
```

- Cache key includes the user, because private repository access is per token.
- Entries expire after a configurable TTL (default 15 minutes) but remain usable as a stale fallback.
- ETag entries are deleted on logout only if the user requests a full wipe.
- The client never calls GitHub directly after v0.3.

---

## 7. Prisma Models (v0.3 baseline)

```prisma
model User {
  id            String   @id @default(cuid())
  githubId      String   @unique
  login         String   @unique
  avatarUrl     String?
  tokenCipher   Bytes?
  createdAt     DateTime @default(now())
  sessions      Session[]
  cacheEntries  GithubCache[]
  profile       HeroProfile?
}

model Session {
  id        String   @id @default(cuid())
  userId    String
  tokenHash String   @unique
  expiresAt DateTime
  createdAt DateTime @default(now())
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
}

model GithubCache {
  id        String   @id @default(cuid())
  userId    String
  url       String
  etag      String?
  payload   Json
  fetchedAt DateTime @default(now())
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@unique([userId, url])
}
```

v0.6 adds `HeroProfile`, `InventoryItem`, `Run`, `RepoMetric`, and `BestiaryEntry`. v0.8 adds
`WebhookEvent` and `EventOutbox`.

---

## 8. Progression API (v0.6)

- `GET /api/progress` returns the global profile, inventory, and aggregated metrics.
- `PUT /api/progress` accepts an immutable run result, not arbitrary state.
- The server computes totals; the client never sends a level or gold value it did not earn.
- Runs are append-only; the profile is derived from runs plus explicit unlocks.
- Conflicts resolve by run ID, so retries are idempotent.

---

## 9. Security

| Concern | Control |
|---------|---------|
| Token theft | Server-side encryption, never in the browser, redacted logs |
| CSRF | `SameSite=Lax` cookies, state validation, origin check on mutations |
| Session fixation | New session ID on login, rotation, expiry |
| Injection | Prisma parameterization and Zod validation |
| Rate limits | Per-session and per-IP limits on API routes |
| Secrets | Environment variables only; never committed |
| Webhook forgery | HMAC signature verification (v0.8) |
| Dependency risk | Pinned versions, audit in CI |

---

## 10. Local Development

```bash
docker compose up -d postgres
pnpm --filter server prisma migrate dev
pnpm --filter server dev
pnpm --filter client dev
```

- PostgreSQL runs in Docker with a named volume.
- `.env.local` holds local OAuth credentials; it is gitignored.
- The OAuth App uses the localhost callback.
- Vite proxies `/api` to `http://localhost:3000`.

---

## 11. Error Model

```ts
interface ApiError {
  code: 'unauthorized' | 'forbidden' | 'rate_limited' | 'not_found' | 'validation' | 'internal';
  message: string;
  retryAfter?: number;
}
```

- `rate_limited` carries `retryAfter` and lets the client offer Sandbox.
- `unauthorized` clears the client session and returns to the connect screen.
- Internal errors never include stack traces or tokens.

---

## 12. References

- `docs/adr/v0.3.0/10-monorepo-single-origin.md`
- `docs/adr/v0.3.0/11-github-oauth-sessions.md`
- `docs/adr/v0.3.0/12-prisma-postgres.md`
- `docs/architecture/12-deployment.md`
- `docs/architecture/13-realtime-events.md`
