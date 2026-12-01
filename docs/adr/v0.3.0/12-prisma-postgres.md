# 12 — Prisma and PostgreSQL for Persistence

**Date**: 2026-12-01
**Status**: Accepted
**Version**: 0.3.0
**Area**: persistence

---

## Context

v0.3.0 needs server-side storage for users, sessions, encrypted tokens, and the ETag cache. v0.6.0
adds global progression, inventory, run history, metrics, and the Bestiary. The data is relational,
benefits from transactions, and must survive deploys.

The browser cannot be the source of truth once OAuth and multi-device progression exist.

---

## Decision

Use **Prisma** with **PostgreSQL**:

- PostgreSQL runs in Docker locally and on Neon (or Render PostgreSQL) in production.
- Prisma owns the schema, migrations, and typed client.
- v0.3.0 models: `User`, `Session`, `GithubCache`.
- v0.6.0 models: `HeroProfile`, `InventoryItem`, `Run`, `RepoMetric`, `BestiaryEntry`.
- v0.8.0 models: `WebhookEvent`, `EventOutbox`.
- Migrations use expand/contract so a rollback can run the previous app version.

---

## Rationale

- PostgreSQL is relational, transactional, and well supported by both Neon and Render.
- Prisma provides typed queries, migrations, and a clear schema file.
- The data model has clear relations (user -> sessions, runs, bestiary entries).
- Managed PostgreSQL removes operational burden for a small team.
- Docker gives a local database with no network dependency.

---

## Alternatives Considered

- **SQLite.** Simple locally, but weak for concurrent production writes and managed hosting.
  Rejected for production.
- **IndexedDB in the browser.** No server, but no multi-device progression and no webhook state.
  Rejected for v0.6.
- **Drizzle ORM.** Lighter and SQL-first, but Prisma's migration workflow is more approachable for
  this team. Rejected.
- **MongoDB.** Flexible documents, but the data is relational and benefits from constraints.

---

## Consequences

- Local development requires Docker Compose.
- Every schema change needs a migration and a backup before release.
- Connection pooling is required on serverless-friendly providers.
- The client never talks to the database; the server API is the only path.
- Run records are append-only; the profile is derived.

---

## References

- `docs/architecture/11-backend-auth-persistence.md`
- `docs/architecture/12-deployment.md`
- `docs/roadmap/v0.6.0/README.md`
