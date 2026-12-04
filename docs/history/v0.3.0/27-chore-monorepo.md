# 27 — chore/0.3.0-monorepo

**Branch**: `chore/0.3.0-monorepo`
**Status**: Merged
**PR**: #49
**Owner**: Y
**Version**: 0.3.0
**Date**: 2026-12-04

---

## Objective

T23–T27 and T31 foundation: migrate to the client/server workspace, add Hono, Prisma/PostgreSQL,
OAuth sessions, the server-side ETag cache, Docker, and the client server mode.

---

## What Was Done

- Moved the Vite app to `client/`, added `server/` and `shared/`.
- Added the pnpm workspace and root scripts for dev, build, start, typecheck, test, and lint.
- Added `@mm/shared` with the existing contracts and types; client re-exports them.
- Added Hono routes: health, OAuth login/callback/logout, `/api/me`, and repository telemetry.
- Added Prisma models `User`, `Session`, and `GithubCache`, an initial migration, Docker Compose
  PostgreSQL, and `.env.example`.
- Added AES-256-GCM token encryption, hashed session tokens, HttpOnly cookies, and OAuth state.
- Added the server-side GitHub client with ETag caching and rate-limit mapping.
- The client tries the server telemetry endpoint before falling back to anonymous/PAT Octokit.
- Added a **Sign in with GitHub** link to the connect modal and a Vite `/api` proxy.
- Split Kaplay into its own chunk; production Hono serves `client/dist` with an SPA fallback.

---

## Verification

- [x] `pnpm -r typecheck`
- [x] `pnpm test` (166 client + 2 server tests)
- [x] `pnpm build` (client and server)
- [x] Prisma client generated and migration SQL present
- [x] No database required for `/api/health`

---

## Known Gaps

- OAuth end-to-end needs real GitHub OAuth App credentials and a running PostgreSQL.
- PR entities and boss archetypes are the next branch.
- Production deployment is documented in the release guide.

---

## References

- Roadmap: `docs/roadmap/v0.3.0/README.md`
- Epic: [#15](https://github.com/YonaZakkart/merge-and-monsters/issues/15)
- Previous branch: `docs/history/v0.2.0/26-chore-release-0.2.0.md`
