# Roadmap — Version 0.3.0

**Version**: 0.3.0
**Theme**: Full Telemetry, Pull Requests, OAuth, and Deployment
**Status**: Released
**Epic issue**: [#15](https://github.com/YonaZakkart/merge-and-monsters/issues/15)
**Depends on**: 0.2.0
**Integration branch**: `dev`
**Last updated**: 2026-12-01

---

## 1. Objective

Make GitHub data tactical and put the game on a real server. Pull requests become elites and loot,
issues become differentiated bosses, OAuth unlocks private repositories and higher rate limits, and
the whole app deploys to a single origin.

This is the architectural gate for everything after it.

---

## 2. Why This Version

v0.2 proves the loop with sandbox data. v0.3 connects that loop to real repositories without hitting
the 60 req/hour anonymous limit and without exposing tokens to the browser.

The server also unlocks:

- Private repositories.
- Server-side ETag caching shared across reloads and devices.
- PostgreSQL as the base for progression and the bestiary in v0.6.
- A persistent Node process ready for SSE and webhooks in v0.8.

---

## 3. Scope

### In scope

- `client/` + `server/` pnpm workspace and single-origin build.
- Hono API and static client serving.
- GitHub OAuth App, callback, HttpOnly session cookie, server-side token storage.
- Private repository access.
- Server-side ETag cache in PostgreSQL.
- Pull request behaviors: open elite, merged altar or chest, dirty traps.
- Boss archetypes by label.
- Boss scaling by issue age.
- Local Docker PostgreSQL, Vite proxy, localhost OAuth callback.
- Production deployment to Render and Neon or Render PostgreSQL.

### Out of scope

- Git skills, inventory, forge, co-author allies.
- Bestiary, multi-repo progression, chiptune soundtrack.
- Webhooks and live events.

---

## 4. Workstreams

| # | Workstream | Outcome | Primary labels |
|---|------------|---------|----------------|
| W1 | Monorepo migration | `client/` and `server/` build together | `area:backend`, `area:deployment` |
| W2 | Server foundation | Hono routes, static serving, health check | `area:backend` |
| W3 | Auth | OAuth login, sessions, private repos | `area:auth`, `area:security` |
| W4 | Caching | PostgreSQL ETag cache and rate-limit handling | `area:persistence`, `area:telemetry` |
| W5 | Pull requests | Elites, loot altars, dirty traps | `area:engine`, `area:telemetry` |
| W6 | Boss archetypes | Label-driven behavior and age scaling | `area:engine`, `area:telemetry` |
| W7 | Deployment | Render + Neon, migrations, runbook | `area:deployment` |

---

## 5. Task Breakdown

| ID | Task | Area | Depends on | Acceptance |
|----|------|------|------------|------------|
| T23 | Monorepo migration | `backend` | — | `client/` and `server/` build from the root; old `src/` paths removed |
| T24 | Hono server skeleton | `backend` | T23 | `/api/health` responds; built client is served with SPA fallback |
| T25 | Prisma schema and Docker PostgreSQL | `persistence` | T24 | Local database starts with Docker Compose; first migration applies |
| T26 | GitHub OAuth and sessions | `auth` | T24, T25 | Login, callback, session cookie, logout, private repo access |
| T27 | Server-side ETag cache | `persistence`, `telemetry` | T25, T26 | Conditional requests reuse cached payloads; rate limits handled |
| T28 | Pull request entities | `engine`, `telemetry` | T26 | Open elite gate, merged loot altar, dirty spike traps |
| T29 | Boss archetypes by label | `engine`, `telemetry` | T26 | Bug, enhancement, documentation, and security variants play differently |
| T30 | Boss scaling by age | `engine`, `telemetry` | T29 | Older issues produce higher corruption, damage, and HP |
| T31 | Production deployment | `deployment` | T24–T30 | Render service serves client and API; Neon migrations applied |
| T32 | E2E, security, and docs | `security`, `docs` | T26–T31 | OAuth e2e, token audit, rate-limit test, deployment runbook |

---

### 5.1 Progress

| Task | Status | Notes |
|------|--------|-------|
| T23 | Completed | pnpm workspace with `client/`, `server/`, `shared/` |
| T24 | Completed | Hono health, OAuth routes, static serving, SPA fallback |
| T25 | Completed | Prisma schema, initial migration, Docker PostgreSQL |
| T26 | Completed | OAuth login/callback/logout, sessions, token encryption |
| T27 | Completed | Server-side ETag cache and rate limiting |
| T28 | Completed | Open PR elites, merged PR loot, dirty PR traps |
| T29 | Completed | Boss archetype modifiers by label |
| T30 | Completed | Issue age already scales boss HP; profiles tune behavior |
| T31 | In Progress | Deployment guide and `private/despliegue.md` |
| T32 | In Progress | Final e2e, security, and release regression |

## 6. Pull Request Mapping

| GitHub state | In-game role | Behavior |
|--------------|--------------|----------|
| Open PR | Elite mini-boss | Guards the exit of a room; must be defeated to advance |
| Merged PR | Altar or chest | Grants loot based on the primary language and test coverage |
| Dirty PR (`mergeable: false`) | Hazard | Spawns spike traps in the room |
| Draft PR | Dormant elite | Sleeping until the next room is cleared |

Loot examples:

- TypeScript -> armor penetration.
- Tests present -> temporary shield.
- Documentation-only -> Code Shard bonus.
- CI configuration -> energy regeneration.

---

## 7. Boss Archetypes

| Labels | Archetype | Pattern |
|--------|-----------|---------|
| `bug`, `critical` | Poison horror | Fast, leaves acid pools, regenerates unless pressured |
| `enhancement`, `feature` | Armored golem | High frontal armor, must be hit from behind after a dash |
| `documentation`, `help wanted` | Necromancer | Summons waves of old commit mobs until its totems are destroyed |
| `security` | Warden | Telegraphed laser sweeps and shield phases |

Difficulty scales with `created_at` age, capped by the same 60-day window used in v0.1.

---

## 8. Architecture Impact

- The repository becomes a pnpm workspace with `client/`, `server/`, and `shared/` contracts.
- The engine stays in the client; the adapter splits into a browser client for live calls and a
  server-side fetcher for cached telemetry.
- Session state replaces the `sessionStorage` PAT flow.
- Prisma migrations become part of the release checklist.

ADRs: `docs/adr/v0.3.0/10-monorepo-single-origin.md`, `11-github-oauth-sessions.md`,
`12-prisma-postgres.md`.

---

## 9. Exit Criteria

1. OAuth login works locally and in production, including a private repository.
2. Tokens never reach browser storage; logout revokes the session.
3. Reopening a dungeon uses the ETag cache instead of the GitHub API.
4. All four boss archetypes and the three PR behaviors are playable.
5. The production URL serves the game and the API from one origin.
6. `prisma migrate deploy` runs cleanly and is documented.
7. The e2e smoke test and the deployment runbook are complete.
8. `dev` merges into `main` and `v0.3.0` is tagged.

---

## 10. Risks and Mitigations

| Risk | Impact | Mitigation |
|------|--------|------------|
| OAuth callback mismatch between local and production | Blocks login | Register both callback URLs in the OAuth App and derive the redirect from `APP_URL` |
| Token leakage through logs or errors | Security incident | Encrypt at rest, redact logs, audit in T32 |
| Rate limits during dungeon generation | Broken runs | ETag cache, conditional requests, server-side throttling, sandbox fallback |
| Monorepo migration breaks the existing build | Blocks the version | Migrate in one branch with a full regression gate before feature work |
| Render cold starts or restarts during play | Lost session | Health checks, session in PostgreSQL, graceful reconnect |
| Migration lock-in to Neon | Ops risk | Plain PostgreSQL and Prisma; no provider-specific features |

---

## 11. Issue Plan

- Epic: [#15](https://github.com/YonaZakkart/merge-and-monsters/issues/15)
- Labels: `epic`, `version:v0.3`, `area:backend`, `area:auth`, `area:persistence`,
  `area:telemetry`, `area:deployment`, `type:feature`, `priority:p0`
- Task issues are created when the version starts.

---

## 12. References

- `docs/roadmap/README.md` — global roadmap and release process
- `docs/architecture/08-target-platform.md`
- `docs/architecture/11-backend-auth-persistence.md`
- `docs/architecture/12-deployment.md`
- `docs/adr/v0.3.0/10-monorepo-single-origin.md`
- `docs/adr/v0.3.0/11-github-oauth-sessions.md`
- `docs/adr/v0.3.0/12-prisma-postgres.md`
