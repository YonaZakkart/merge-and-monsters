# 10 — Monorepo with a Single-Origin Server

**Date**: 2026-12-01
**Status**: Accepted
**Version**: 0.3.0
**Area**: architecture, deployment

---

## Context

v0.3.0 introduces OAuth, a server-side ETag cache, PostgreSQL, and later webhooks. Splitting the
client and server into separate deployments would require CORS configuration, cross-site cookies, and
two deploy pipelines. Serverless functions would also complicate SSE and webhooks.

---

## Decision

Use a pnpm workspace with `client/`, `server/`, and `shared/`, deployed as **one service**:

- `client/`: Vite, React, Kaplay.
- `server/`: Hono, Prisma, PostgreSQL access.
- `shared/`: TypeScript contracts used by both.
- In production, Hono serves `/api/*` and the built client from `client/dist`.
- In development, Vite proxies `/api` to the Hono dev server.

---

## Rationale

- One origin removes CORS and makes session cookies first-party.
- One deploy pipeline is simpler to operate and roll back.
- A persistent Node process supports SSE and webhooks without migration.
- A monorepo keeps contracts in sync and allows atomic changes across client and server.
- The shared package prevents type drift between API and UI.

---

## Alternatives Considered

- **Separate frontend and backend deployments.** More moving parts, CORS, cross-site cookies, two
  pipelines. Rejected.
- **Serverless functions.** Poor fit for SSE and long-lived webhook processing. Rejected.
- **Single package without workspaces.** Blurs client/server boundaries and complicates builds.
  Rejected.
- **Separate repositories.** Strong isolation, but painful for a two-developer project and for
  atomic contract changes. Rejected.

---

## Consequences

- The repository restructures in v0.3.0; this is a dedicated migration task.
- The build compiles `shared`, then `client`, then `server`.
- Hono must serve static files with correct cache headers and an SPA fallback.
- Local development requires two processes plus Docker PostgreSQL.
- CI builds the whole workspace.

---

## References

- `docs/architecture/08-target-platform.md`
- `docs/architecture/12-deployment.md`
- `docs/roadmap/v0.3.0/README.md`
