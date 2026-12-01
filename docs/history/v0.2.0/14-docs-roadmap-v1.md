# 14 — docs/0.2.0-roadmap-v1.0

**Branch**: `docs/0.2.0-roadmap-v1.0`
**Status**: PR Open
**PR**: https://github.com/YonaZakkart/merge-and-monsters/pull/20
**Owner**: Y
**Version**: 0.2.0
**Date**: 2026-12-01

---

## Objective

Define the product and architecture roadmap from v0.1.0 to v1.0.0, adopt the `dev` integration
branch, and establish the issue and label workflow. Documentation only: no application code changed.

---

## What Was Done

- Added the global roadmap with the version table, release flow, dependency graph, and issue tracking.
- Added one roadmap folder per version: v0.2.0, v0.3.0, v0.4.0, v0.6.0, v0.8.0, and v1.0.0, each with
  objective, scope, workstreams, task breakdown, exit criteria, and risks.
- Defined the target platform: `game-engine/` (Kaplay), `github-adapter/`, `ui-hud/`, then a
  `client/` + `server/` + `shared/` monorepo from v0.3.
- Documented procedural dungeons, combat and entities, backend/auth/persistence, deployment, and
  realtime events.
- Recorded ADRs 07–13: Kaplay, deterministic dungeons, the `dev` branch, the single-origin monorepo,
  GitHub OAuth sessions, Prisma and PostgreSQL, and SSE.
- Added the issues and labels process, created the label taxonomy, and opened six epic issues
  (#14–#19).
- Updated `.kiro/steering/` for the `dev` workflow, the target stack, and the issue rules.
- Created the `dev` branch from `main`.

---

## Main Changes

- `docs/roadmap/README.md` and `docs/roadmap/v0.2.0`–`v1.0.0`: new.
- `docs/architecture/08-target-platform.md`–`13-realtime-events.md`: new target docs.
- `docs/adr/v0.2.0/`, `v0.3.0/`, `v0.8.0/`: ADRs 07–13.
- `docs/process/issues-and-labels.md`: new label and issue conventions.
- `docs/INDEX.md`: new structure, ADR register, roadmap, issues, and changelog.
- `.kiro/steering/conventions.md`, `agents.md`, `tech-stack.md`: `dev` flow and target stack.
- `.kiro/steering/tech-stack.md`: the old "no backend" rule is superseded by the v0.3 plan.

---

## Verification

- [x] All new documentation is in English
- [x] Internal links resolve within the repository
- [x] Issue references (#14–#19) match the created epics
- [x] `pnpm biome check .` still passes (documentation only)
- [x] `pnpm typecheck` and `pnpm test` unchanged (no code touched)
- [x] `dev` created from `main` and pushed

---

## Gotchas

None.

---

## References

- Global roadmap: `docs/roadmap/README.md`
- Target platform: `docs/architecture/08-target-platform.md`
- Issues and labels: `docs/process/issues-and-labels.md`
- Epics: [#14](https://github.com/YonaZakkart/merge-and-monsters/issues/14),
  [#15](https://github.com/YonaZakkart/merge-and-monsters/issues/15),
  [#16](https://github.com/YonaZakkart/merge-and-monsters/issues/16),
  [#17](https://github.com/YonaZakkart/merge-and-monsters/issues/17),
  [#18](https://github.com/YonaZakkart/merge-and-monsters/issues/18),
  [#19](https://github.com/YonaZakkart/merge-and-monsters/issues/19)
