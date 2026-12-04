# INDEX — Documentation Map

**Project**: Merge & Monsters
**Last updated**: 2026-12-01
**Stable version**: `0.7.0` (released)
**In development**: `1.0.0` (planned)
**Branches**: `main` (released versions) and `dev` (integration)

> Entry point for agents: `.kiro/steering/agents.md`. Work conventions: `.kiro/steering/conventions.md`.

---

## 1. Root Documents

| File | Purpose |
|------|---------|
| `README.md` | Public project overview, setup, and play instructions. |
| `docs/INDEX.md` | This map. |

---

## 2. Directory Structure

```text
docs/
├── INDEX.md                  # this file
├── roadmap/                  # global plan and one folder per version
│   ├── README.md             # v0.1.0 -> v1.0.0, release process, issue tracking
│   ├── v0.1.0/               # released
│   ├── v0.2.0/               # planned
│   ├── v0.3.0/               # planned
│   ├── v0.4.0/               # planned
│   ├── v0.5.0/               # planned
│   ├── v0.6.0/               # planned
│   ├── v0.7.0/               # planned
│   └── v1.0.0/               # planned
├── architecture/             # how the system works today and the target platform
├── adr/                      # technical decisions, one folder per version
│   ├── v0.1.0/               # 01-06
│   ├── v0.2.0/               # 07-09
│   ├── v0.3.0/               # 10-12
│   └── v0.7.0/               # 13
├── process/                  # issue and label conventions
├── tasks/                    # executable work with checklists
│   └── v0.1.0/               # tasks for version 0.1.0
├── history/                  # record of every branch pushed and ready for PR
│   ├── v0.1.0/
│   └── v0.2.0/
└── gotchas/                  # bugs, traps, and unexpected behaviors
    ├── v0.1.0/
    └── v0.2.0/
```

- Numbering is **global** and does not reset between versions.
- README convention files live at the root of each folder and apply to all versions.
- `architecture/` describes the shipped system in `00`–`07` and the target platform in `08`–`13`.
- `roadmap/` has one folder per planned version plus a global `README.md`.

---

## 3. Architecture

### Shipped system (v0.1.0)

| File | Content |
|------|---------|
| `architecture/00-overview.md` | Purpose, principles, stack, module map, and data flow. |
| `architecture/01-project-structure.md` | Folder layout, responsibilities, and dependency rules. |
| `architecture/02-telemetry-mapping.md` | GitHub API client, ETag caching, XP/HP formulas, monster archetypes. |
| `architecture/03-game-engine.md` | Canvas loop, renderer, sprite system, particles, and screen shake. |
| `architecture/04-audio-synth.md` | Web Audio API oscillator design, waveforms, and mute toggle. |
| `architecture/05-state-management.md` | Zustand store structure, localStorage persistence, and canvas sync. |
| `architecture/06-hud-and-ui.md` | HUD components, dark/gold palette, combat log, and modal structure. |
| `architecture/07-i18n.md` | Locales, namespaces, keys, and format conventions. |

### Target platform (v0.2.0 -> v1.0.0)

| File | Content |
|------|---------|
| `architecture/08-target-platform.md` | Module split (`game-engine`, `github-adapter`, `ui-hud`), monorepo, runtime topology, migration path. |
| `architecture/09-procedural-dungeons.md` | `DungeonSeed`, biomes from folders, room graph, difficulty, fog of war, failure modes. |
| `architecture/10-combat-and-entities.md` | Kaplay scenes, entity taxonomy, combat formulas, PRs, boss archetypes, skills, allies. |
| `architecture/11-backend-auth-persistence.md` | Hono routes, OAuth, sessions, ETag cache, Prisma models, security. |
| `architecture/12-deployment.md` | Local Docker, Vite proxy, Render + Neon, migrations, rollback, observability. |
| `architecture/13-realtime-events.md` | Webhooks, event mapping, SSE, replay, security, operations. |

---

## 4. ADR — Decision Register

### Version `0.1.0` — `adr/v0.1.0/`

| No. | File | Decision | Status |
|-----|------|----------|--------|
| 01 | `adr/v0.1.0/01-architecture-client-spa.md` | 100% client SPA, no backend | Accepted |
| 02 | `adr/v0.1.0/02-state-zustand-localstorage.md` | Zustand + localStorage for game state | Accepted |
| 03 | `adr/v0.1.0/03-engine-canvas-decoupled.md` | Canvas loop decoupled from React renders | Accepted |
| 04 | `adr/v0.1.0/04-audio-web-audio-api.md` | Zero-asset SFX via Web Audio API | Accepted |
| 05 | `adr/v0.1.0/05-telemetry-octokit-etag.md` | Octokit with ETag caching and Sandbox fallback | Accepted |
| 06 | `adr/v0.1.0/06-i18n-en-es.md` | i18next with English source and Spanish translation | Accepted |

### Version `0.2.0` — `adr/v0.2.0/`

| No. | File | Decision | Status |
|-----|------|----------|--------|
| 07 | `adr/v0.2.0/07-engine-kaplay.md` | Kaplay as the game engine | Accepted |
| 08 | `adr/v0.2.0/08-procedural-dungeons.md` | Deterministic dungeons from the repository tree | Accepted |
| 09 | `adr/v0.2.0/09-dev-integration-branch.md` | `dev` integration branch and version releases | Accepted |

### Version `0.3.0` — `adr/v0.3.0/`

| No. | File | Decision | Status |
|-----|------|----------|--------|
| 10 | `adr/v0.3.0/10-monorepo-single-origin.md` | pnpm monorepo with a single-origin Hono server | Accepted |
| 11 | `adr/v0.3.0/11-github-oauth-sessions.md` | GitHub OAuth with server-side sessions | Accepted |
| 12 | `adr/v0.3.0/12-prisma-postgres.md` | Prisma and PostgreSQL for persistence | Accepted |

### Version `0.7.0` — `adr/v0.7.0/`

| No. | File | Decision | Status |
|-----|------|----------|--------|
| 13 | `adr/v0.7.0/13-realtime-sse.md` | SSE first for realtime events | Accepted |

---

## 5. Roadmap

### Global plan

`roadmap/README.md` — product direction, version table, release process, dependency graph, and issue
tracking.

| Version | Theme | Status | Epic |
|---------|-------|--------|------|
| 0.1.0 | Base prototype | Released | — |
| 0.2.0 | Interactive core and procedural rooms | Released | [#14](https://github.com/YonaZakkart/merge-and-monsters/issues/14) |
| 0.3.0 | Full telemetry, PRs, OAuth, deployment | Released | [#15](https://github.com/YonaZakkart/merge-and-monsters/issues/15) |
| 0.4.0 | RPG progression, account UX, Git skills, inventory | Released | [#16](https://github.com/YonaZakkart/merge-and-monsters/issues/16) |
| 0.5.0 | Repository graph and technical-debt biomes | Released | [#58](https://github.com/YonaZakkart/merge-and-monsters/issues/58) |
| 0.6.0 | Multi-repo persistence, bestiary, audio | Released | [#17](https://github.com/YonaZakkart/merge-and-monsters/issues/17) |
| 0.7.0 | Live sync with webhooks and CI/CD events | Released | [#18](https://github.com/YonaZakkart/merge-and-monsters/issues/18) |
| 1.0.0 | Campaign, polish, and profile card | Planned | [#19](https://github.com/YonaZakkart/merge-and-monsters/issues/19) |

### Version `0.1.0` — `roadmap/v0.1.0/`

Full plan with parallel-work map, file ownership table, and checkpoint rules:
`roadmap/v0.1.0/README.md`.

| No. | Branch | Owner | Phase | Status |
|-----|--------|-------|-------|--------|
| R01 | `chore/0.1.0-project-foundation` | Y | 0 — Foundation | Completed |
| R02 | `feature/0.1.0-scaffold-Y` | Y | 1 — Base | Completed |
| R03 | `feature/0.1.0-github-client-Y` | Y | 2 — Core modules | Completed |
| R04 | `feature/0.1.0-telemetry-mapper-C` | C | 2 — Core modules | Completed |
| R05 | `fix/0.1.0-checkpoint-1` | Y | CP-1 | Completed |
| R06 | `feature/0.1.0-game-store-C` | C | 3 — State | Completed (recovered in R07) |
| R07 | `feature/0.1.0-canvas-renderer-Y` | Y | 3 — State | Completed |
| R08 | `feature/0.1.0-audio-synth-C` | C | 3 — State | Completed |
| R09 | `fix/0.1.0-checkpoint-2` | C | CP-2 | Completed (wiring finished in R10) |
| R10 | `feature/0.1.0-hud-components-Y` | Y | 4 — UI | Completed |
| R11 | `fix/0.1.0-checkpoint-3` | C | CP-3 | Completed |
| R12 | `chore/0.1.0-review-phase-1` | Y | 5 — Close | Completed |
| R13 | `chore/release-0.1.0` | Y | 5 — Close | Completed |

---

## 6. Tasks

### Version `0.1.0` — `tasks/v0.1.0/`

| No. | File | Branch | Owner | Status |
|-----|------|--------|-------|--------|
| T01 | `tasks/v0.1.0/01-project-foundation.md` | R01 | Y | Completed |
| T02 | `tasks/v0.1.0/02-scaffold.md` | R02 | Y | Completed |
| T03 | `tasks/v0.1.0/03-github-client.md` | R03 | Y | Completed |
| T04 | `tasks/v0.1.0/04-telemetry-mapper.md` | R04 | C | Completed |
| T05 | `tasks/v0.1.0/05-checkpoint-1.md` | R05 | Y | Completed |
| T06 | `tasks/v0.1.0/06-game-store.md` | R06 | C | Completed |
| T07 | `tasks/v0.1.0/07-canvas-renderer.md` | R07 | Y | Completed |
| T08 | `tasks/v0.1.0/08-audio-synth.md` | R08 | C | Completed |
| T09 | `tasks/v0.1.0/09-checkpoint-2.md` | R09 | C | Completed |
| T10 | `tasks/v0.1.0/10-hud-components.md` | R10 | Y | Completed |
| T11 | `tasks/v0.1.0/11-checkpoint-3.md` | R11 | C | Completed |
| T12 | `tasks/v0.1.0/12-review-phase-1.md` | R12 | Y | Completed |
| T13 | `tasks/v0.1.0/13-release-0.1.0.md` | R13 | Y | Completed |

### Version `0.2.0` and later

Task breakdowns live in each `roadmap/<version>/README.md` (T14 onward). Task files are created when
the version starts and are linked to the version epic.

---

## 7. Branch History

### Version `0.1.0` — `history/v0.1.0/`

| No. | File | Branch | Status |
|-----|------|--------|--------|
| 01 | `history/v0.1.0/01-chore-project-foundation.md` | `chore/0.1.0-project-foundation` | Merged |
| 02 | `history/v0.1.0/02-feature-scaffold-Y.md` | `feature/0.1.0-scaffold-Y` | Merged |
| 03 | `history/v0.1.0/03-feature-github-client-Y.md` | `feature/0.1.0-github-client-Y` | Merged |
| 04 | `history/v0.1.0/04-feature-telemetry-mapper-C.md` | `feature/0.1.0-telemetry-mapper-C` | Merged |
| 05 | `history/v0.1.0/05-fix-checkpoint-1.md` | `fix/0.1.0-checkpoint-1` | Merged |
| 06 | `history/v0.1.0/06-feature-game-store-C.md` | `feature/0.1.0-game-store-C` | Merged (empty) |
| 07 | `history/v0.1.0/07-feature-canvas-renderer-Y.md` | `feature/0.1.0-canvas-renderer-Y` | Merged |
| 08 | `history/v0.1.0/08-feature-audio-synth-C.md` | `feature/0.1.0-audio-synth-C` | Merged |
| 09 | `history/v0.1.0/09-fix-checkpoint-2.md` | `fix/0.1.0-checkpoint-2` | Merged |
| 10 | `history/v0.1.0/10-feature-hud-components-Y.md` | `feature/0.1.0-hud-components-Y` | Merged |
| 11 | `history/v0.1.0/11-fix-checkpoint-3.md` | `fix/0.1.0-checkpoint-3` | Merged |
| 12 | `history/v0.1.0/12-chore-review-phase-1.md` | `chore/0.1.0-review-phase-1` | Merged |
| 13 | `history/v0.1.0/13-chore-release-0.1.0.md` | `chore/release-0.1.0` | Merged |

### Version `0.6.0` — `history/v0.6.0/`

| No. | File | Branch | Status |
|-----|------|--------|--------|
| 37 | `history/v0.6.0/37-feature-persistence-bestiary.md` | `feat/0.6.0-persistence-bestiary` | Merged |
| 38 | `history/v0.6.0/38-chore-release-0.6.0.md` | `chore/release-0.6.0` | Merged |
| 39 | `history/v0.6.0/39-fix-map-fidelity.md` | `fix/0.6.1-map-fidelity` | Merged |
| 40 | `history/v0.6.0/40-fix-room-flow.md` | `fix/0.6.2-room-flow` | Merged |
| 41 | `history/v0.7.0/41-feature-live-sync.md` | `feat/0.7.0-live-sync` | Merged |

### Version `0.5.0` — `history/v0.5.0/`

| No. | File | Branch | Status |
|-----|------|--------|--------|
| 35 | `history/v0.5.0/35-feature-repo-graph.md` | `feat/0.5.0-repo-graph` | Merged |
| 36 | `history/v0.5.0/36-chore-release-0.5.0.md` | `chore/release-0.5.0` | Merged |

### Version `0.4.0` — `history/v0.4.0/`

| No. | File | Branch | Status |
|-----|------|--------|--------|
| 32 | `history/v0.4.0/32-feature-account-ux.md` | `feat/0.4.0-account-ux` | Merged |
| 33 | `history/v0.4.0/33-feature-rpg-skills.md` | `feat/0.4.0-rpg-skills` | Merged |
| 34 | `history/v0.4.0/34-chore-release-0.4.0.md` | `chore/release-0.4.0` | Merged |

### Version `0.3.0` — `history/v0.3.0/`

| No. | File | Branch | Status |
|-----|------|--------|--------|
| 27 | `history/v0.3.0/27-chore-monorepo.md` | `chore/0.3.0-monorepo` | Merged |
| 28 | `history/v0.3.0/28-feature-pr-boss.md` | `feat/0.3.0-pr-boss` | Merged |
| 29 | `history/v0.3.0/29-docs-deployment.md` | `docs/0.3.0-deployment` | Merged |
| 30 | `history/v0.3.0/30-chore-release-0.3.0.md` | `chore/release-0.3.0` | Merged |
| 31 | `history/v0.3.0/31-fix-render-cjs.md` | `fix/0.3.1-render-cjs` | Merged |

### Version `0.2.0` — `history/v0.2.0/`

| No. | File | Branch | Status |
|-----|------|--------|--------|
| 14 | `history/v0.2.0/14-docs-roadmap-v1.md` | `docs/0.2.0-roadmap-v1.0` | Merged |
| 15 | `history/v0.2.0/15-feature-interactive-core.md` | `feature/0.2.0-interactive-core` | Merged |
| 16 | `history/v0.2.0/16-fix-kaplay-default.md` | `fix/0.2.0-kaplay-default` | Merged |
| 17 | `history/v0.2.0/17-fix-kaplay-singleton.md` | `fix/0.2.0-kaplay-singleton` | Merged |
| 18 | `history/v0.2.0/18-feature-doors.md` | `feature/0.2.0-doors` | Merged |
| 19 | `history/v0.2.0/19-feature-combat-core.md` | `feature/0.2.0-combat-core` | Merged |
| 20 | `history/v0.2.0/20-feature-code-shards.md` | `feature/0.2.0-code-shards` | Merged |
| 21 | `history/v0.2.0/21-feature-boss-patterns.md` | `feature/0.2.0-boss-patterns` | Merged |
| 22 | `history/v0.2.0/22-feature-minimap.md` | `feature/0.2.0-minimap` | Merged |
| 23 | `history/v0.2.0/23-feature-sandbox-integration.md` | `feature/0.2.0-sandbox-integration` | Merged |
| 24 | `history/v0.2.0/24-feature-performance.md` | `feature/0.2.0-performance` | Merged |
| 25 | `history/v0.2.0/25-fix-leave-sandbox.md` | `fix/0.2.0-leave-sandbox` | Merged |
| 26 | `history/v0.2.0/26-chore-release-0.2.0.md` | `chore/release-0.2.0` | Merged |

---

## 8. Gotchas

### Version `0.1.0` — `gotchas/v0.1.0/`

| No. | File | Type | Status |
|-----|------|------|--------|
| 991 | `gotchas/v0.1.0/991-error-pr-dedup-tostring.md` | error | Resolved |
| 992 | `gotchas/v0.1.0/992-trap-coauthor-org-email.md` | trap | Resolved |
| 993 | `gotchas/v0.1.0/993-trap-canvas-css-vars.md` | trap | Resolved |
| 994 | `gotchas/v0.1.0/994-error-monster-damage-no-defeat.md` | error | Resolved |
| 995 | `gotchas/v0.1.0/995-error-silent-level-up.md` | error | Resolved |
| 996 | `gotchas/v0.1.0/996-error-ephemeral-monster-after-reload.md` | error | Resolved |
| 997 | `gotchas/v0.1.0/997-error-training-dummy-not-repeatable.md` | error | Resolved |

### Version `0.2.0` — `gotchas/v0.2.0/`

| No. | File | Type | Status |
|-----|------|------|--------|
| 998 | `gotchas/v0.2.0/998-trap-kaplay-canvas-context.md` | trap | Resolved |
| 999 | `gotchas/v0.2.0/999-trap-kaplay-styled-text-brackets.md` | trap | Resolved |
| 1000 | `gotchas/v0.2.0/1000-trap-kaplay-singleton.md` | trap | Resolved |
| 1001 | `gotchas/v0.2.0/1001-trap-kaplay-pending-events.md` | trap | Resolved |
| 1002 | `gotchas/v0.2.0/1002-trap-attacking-flag-kaplay.md` | trap | Resolved |

---

## 9. Issues and Labels

`process/issues-and-labels.md` — label taxonomy (`type:`, `version:`, `area:`, `priority:`), issue
format, epic registry, branch/PR linking, triage, and milestones.

---

## 10. Documentation Changelog

| Date | Change |
|------|--------|
| 2025-01-27 | Initial documentation structure created. ADRs, architecture, roadmap, tasks, history, and gotchas folders for v0.1.0. Steering files in .kiro/. |
| 2025-01-27 | Roadmap redesigned for two-developer parallel work. 13 branches with owner tags (-Y/-C), 3 checkpoints, file ownership table. Tasks renumbered T01-T13. INDEX updated. |
| 2026-11-19 | R02 merged. R03 (GitHub client) pushed: ETag cache, sandbox dataset, rate-limit error, unit tests, `vitest.config.ts`. T03 completed. INDEX and roadmap statuses refreshed. |
| 2026-11-19 | R03 and R04 merged. R05 (Checkpoint 1) fixed seven mapper defects, added the pipeline integration test, closed T04/T05, added gotchas 991 and 992, and dropped agent co-authors from the convention. |
| 2026-11-19 | R05 merged. R06 merged empty (PR #6 has zero files). R07 added the canvas engine, recovered the Zustand store, closed T06/T07, added gotcha 993, and documented the empty-PR recovery. |
| 2026-11-20 | R07/R08/R09 merged (Checkpoint 2 shipped docs only). R10 added the four HUD components, the connect modal, 8 locale keys, SFX wiring, and resize repaint; closed T08/T09/T10. |
| 2026-11-23 | R11 merged (attack lock, PAT hardening, Biome scope). R12 reviewed all of `src/`, fixed monster defeats by damage, silent level ups, sandbox reload state, and Training Dummy repeatability; added gotchas 994–997 and closed T11/T12. |
| 2026-12-01 | R12 merged and R13 released `0.1.0`: public README rewritten with screenshots and controls, final regression passed (121 tests), all history records marked Merged, and tag `v0.1.0` created. Repository branches pruned to `main`. |
| 2026-12-01 | v0.2.0 -> v1.0.0 roadmap defined: one folder per version, target architecture (Kaplay, client/server monorepo, Hono, Prisma, PostgreSQL, Render/Neon), ADRs 07–13, issues and labels process, six epic issues (#14–#19), and the `dev` integration branch. |
| 2026-12-01 | R15 started v0.2.0: Kaplay preview, deterministic dungeon seed and room layout, repository tree fetch with ETag cache, store `dungeonSeed`, and gotchas 998–999. |
| 2026-12-01 | R16 made Kaplay the default engine, kept the v0.1 arena behind `?engine=legacy`, added canvas focus and an engine error overlay, and documented the dungeon controls in the README. |
| 2026-12-01 | R17 fixed the blank dungeon in dev: Kaplay is now a `globalThis` singleton reused across StrictMode/HMR, `stop` switches to an idle scene, `camPos` moved to `setCamPos`, and a favicon was added. Gotcha 1000 recorded. |
| 2026-12-01 | R18 completed T16: doors generated from the room graph, entry-side spawns, door transitions in the Kaplay scene, and tests for door sides and placement. |
| 2026-12-01 | R19 completed T17: mob melee, 50 ms hit-stop, 300 ms dash i-frames, 15% crits, attack cooldown, store `damageHero`/`awardLoot`, mob XP/gold, and gotcha 1001. |
| 2026-12-01 | R20 completed T18: Code Shards in `HeroState`, mob blueprints, loot, persistence, HUD, and locales; rooms guarantee at least two mobs. |
| 2026-12-01 | R21 completed T19: boss charge and acid-pool telegraphs, phase 2 at 50% HP, immunity window, defeat chest, pillar-free boss rooms, and `?room=` debug entry. |
| 2026-12-01 | R22 completed T20: room tracking in the store, `enterRoom`, snake minimap with visited/current/boss states, HUD placement, locales, and tests. |
| 2026-12-01 | R23 completed T21: `damageActiveMonster`, store-driven boss HP, next-issue rebuild, event draining, sandbox button re-enable, and gotcha 1002. |
| 2026-12-01 | R24 completed T22: stress mode, FPS counter, merged wall runs, single floor rectangle, Kaplay chunk split, 60 FPS with 30 mobs, and 164 tests. |
| 2026-12-01 | R25 fixed issue #43: `disconnect`, Change repository header button, locale strings, and tests. |
| 2026-12-01 | R26 released `0.2.0`: version bump, public README and docs updated, final regression, tag `v0.2.0`, and GitHub Release. |
| 2026-12-04 | R27 migrated to the client/server workspace, added Hono, Prisma/PostgreSQL, OAuth sessions, ETag cache, Docker, and the client server mode. |
| 2026-12-04 | R28 mapped open/merged/dirty PRs to elites, loot, and traps; added boss archetype profiles. |
| 2026-12-04 | R29 updated the public setup/deployment docs and added the ignored `private/despliegue.md` guide. |
| 2026-12-04 | R30 released `0.3.0`: workspace version, README/docs, final regression, tag `v0.3.0`, and GitHub Release. |
| 2026-12-04 | R31 fixed Render: server builds as CommonJS, Prisma requires correctly, Node pinned to 22.12.0, and `0.3.1` released. |
| 2026-12-04 | Roadmap restructured: v0.4 adds account UX, repo picker, developer passives, repo-health levels, and UI polish; new v0.5 covers branch graphs and technical-debt biomes. |
| 2026-12-04 | R32 started v0.4.0: GitHub identity, repo picker, explore-by-URL, account header, and modal UX. |
| 2026-12-04 | R33 added repository-derived level/passives, forge stats, energy, three Git skills, co-author allies, and HUD panels. |
| 2026-12-04 | R34 released `0.4.0`: version bump, README/docs, tag `v0.4.0`, and GitHub Release. |
| 2026-12-04 | R35 added branch/PR room graphs and technical-debt biomes (caves, swamp, wasteland, archives). |
| 2026-12-04 | R36 released `0.5.0`: version bump, README/docs, tag `v0.5.0`, and GitHub Release. |
| 2026-12-04 | R37 added HeroProfile/BestiaryEntry persistence, progress API, Bestiary panel, and chiptune music. |
| 2026-12-04 | R38 released `0.6.0`: version bump, README/docs, tag `v0.6.0`, and GitHub Release. |
| 2026-12-04 | R39 fixed map fidelity: branch/PR graph edges, progressive minimap discovery, and one mob per branch commit (30 commits → 30 mobs). Released `0.6.1`. |
| 2026-12-04 | R40 made branch rooms a continuous chain with guaranteed doors and fallback mobs; added the repository banner; next milestone corrected to `0.7.0`. Released `0.6.2`. |
| 2026-12-04 | R41 added GitHub webhooks, HMAC verification, SSE, and live game events. Released `0.7.0`. |
