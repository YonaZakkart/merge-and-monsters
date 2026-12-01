---
inclusion: always
---

# AGENTS — Work Guide

**Project**: Merge & Monsters
**Language**: English
**Stable version**: `0.1.0`
**In development**: `0.2.0` (planned)
**Integration branch**: `dev`

This file is the **entry point** for any agent working on Merge & Monsters. Before touching code,
read in this order:

1. `tech-stack.md` — approved stack, architecture constraints, visual and audio palette.
2. `conventions.md` — commits, branches, versioning, i18n, issues, and Definition of Done.
3. `docs/roadmap/README.md` — global plan from v0.1.0 to v1.0.0.
4. The current `docs/roadmap/<version>/README.md` and its epic issue.
5. `docs/architecture/00-overview.md` for the shipped system, and
   `docs/architecture/08-target-platform.md` for the target.
6. The `docs/adr/<version>/` ADRs related to the area being modified.

---

## 1. Project Context

Merge & Monsters is a **browser-based 16-bit action-RPG dungeon crawler** powered by live GitHub
repository telemetry. The repository is the level generator: folders become rooms, commits become
trash mobs, pull requests become elites and loot, and issues become bosses.

- **Stable**: `0.1.0`, a client-only telemetry viewer.
- **Target**: `1.0.0`, a campaign action-RPG with a small same-origin server.
- **Locales**: English (source, fallback) and Spanish.
- **Versioning**: SemVer, planned milestones on even minor versions.
- **Workflow**: `dev` integrates; `main` only holds released versions.

### Stack by version

| Layer | v0.1.0 (shipped) | v0.2.0 | v0.3.0+ |
|-------|------------------|--------|---------|
| Bundler | Vite | Vite | Vite |
| UI | React 19 + TypeScript | React 19 + TypeScript | React 19 + TypeScript |
| Engine | Custom canvas loop | Kaplay | Kaplay |
| State | Zustand | Zustand | Zustand |
| GitHub API | Octokit in the browser | Octokit in the browser | Octokit on the server |
| Server | None | None | Hono |
| Database | None | None | Prisma + PostgreSQL |
| Deploy | Static | Static | Render + Neon |

---

## 2. Non-Negotiable Rules

| # | Rule |
|---|------|
| 1 | Small, verifiable steps. Do not advance without compiling, passing typecheck, and minimal documentation. |
| 2 | Confirm before coding: objective, affected files, and success criteria. |
| 3 | All code, commits, PRs, comments, and UI text in **English**. |
| 4 | No emojis in UI, commits, or comments. |
| 5 | Branches are cut from `dev`, one per purpose, format `<type>/<version>-<slug>`. `main` only receives released versions. |
| 6 | Every branch references a GitHub issue. PRs target `dev` and include `Closes #N` when applicable. |
| 7 | The agent pushes and opens the PR directly. Version merges `dev` -> `main`, tags, and releases are done by the release owner. |
| 8 | Biome only. No ESLint, no Prettier. |
| 9 | `game-engine/` must not import React, call the GitHub API, or write to browser storage. |
| 10 | `github-adapter/` must not import the engine or render UI. |
| 11 | All user-visible text goes through `t()`. No literal strings in JSX. |
| 12 | All SFX and music are synthesized or CC0. Zero copyrighted audio files. |
| 13 | Every completed branch is registered in `docs/history/<version>/` with issue and PR links. |
| 14 | Atomic commits: one per verified logical block. |
| 15 | Version is bumped **once** in `chore/release-X.Y.Z`. Feature branches do not touch `package.json`. |
| 16 | No feature outside the approved roadmap without an ADR and user approval. |

### Co-authorship

Exactly **one commit per branch** carries a `Co-authored-by` trailer (the heaviest commit). The
co-author is always the **other** party — cross-credit, not self-credit.

| Branch owner | Co-author to use |
|---|---|
| Y (`-Y` branches) | `CarlosGranados-devs <Josuegrana2s@gmail.com>` |
| C (`-C` branches) | `YonaZakkart <musicyonathan@gmail.com>` |

Developer identities:
- **Dev Y**: YonaZakkart `<musicyonathan@gmail.com>`
- **Dev C**: CarlosGranados-devs `<Josuegrana2s@gmail.com>`

AI agents are **not** listed as co-authors. Agent attribution lives in `docs/history/<version>/`.

---

## 3. Agent Workflow

1. **Read**: tech-stack, conventions, the global roadmap, the current version roadmap, the epic issue,
   and the relevant ADRs.
2. **Verify state**: `git status`, current branch, and that `dev` is up to date.
3. **Pick or create the issue**: every branch maps to one issue with version and area labels.
4. **Branch from `dev`**: `<type>/<version>-<slug>`.
5. **Propose plan**: objective, affected files, success criteria, and risks.
6. **Implement in small blocks**: one logical block, one verification, one commit.
7. **Verify**: `pnpm biome check --write .`, `pnpm typecheck`, `pnpm build`, `pnpm test`.
8. **Document**: history file, roadmap status, ADR or gotcha, issue link.
9. **Close**: push, open the PR against `dev`, link the issue, and wait for the release flow.

If a step fails, **reduce scope** before retrying. An unresolved bug is recorded as a gotcha and
blocks the version if it is a blocker.

---

## 4. Where to Document Each Thing

| Need | Location |
|------|----------|
| Work rules, commits, branches, releases | `.kiro/steering/conventions.md` |
| Approved stack and constraints | `.kiro/steering/tech-stack.md` |
| Global plan v0.1.0 -> v1.0.0 | `docs/roadmap/README.md` |
| Version plan and milestones | `docs/roadmap/<version>/README.md` |
| Technical decision with alternatives | `docs/adr/<version>/` |
| How the shipped system works | `docs/architecture/` |
| Target platform and future behavior | `docs/architecture/08`–`13` |
| Issue and label conventions | `docs/process/issues-and-labels.md` |
| Branch pushed and ready for PR | `docs/history/<version>/` |
| Bug, trap, or unexpected behavior | `docs/gotchas/<version>/` |
| General map | `docs/INDEX.md` |

---

## 5. ADR Rules

- Name: `NN-area-case.md` with two digits (`07-engine-kaplay.md`).
- `NN` is **global** and not reused across versions.
- Suggested areas: `architecture`, `data`, `state`, `ui`, `engine`, `audio`, `i18n`, `telemetry`,
  `auth`, `persistence`, `realtime`, `tooling`.
- States: `Proposed`, `Accepted`, `Rejected`, `Superseded by NNN`.
- An accepted ADR is not edited to change the decision: a new ADR supersedes it.
- `Proposed` ADRs that block a branch are resolved **before** starting that branch.
- ADRs are archived in the folder for the version in which they were decided.

Template:

```md
# Title

**Date**: YYYY-MM-DD
**Status**: Proposed | Accepted | Rejected
**Version**: X.Y.Z
**Area**: ...

## Context

## Decision

## Rationale

## Alternatives Considered

## Consequences

## References
```

---

## 6. Roadmap, Tasks, and Issues

- `docs/roadmap/README.md` is the global index: versions, themes, dependencies, and release process.
- `docs/roadmap/<version>/README.md` contains the objective, scope, workstreams, task breakdown, exit
  criteria, and risks.
- Each version has one epic issue (`epic`, `version:vX.Y`, `type:feature`).
- Task issues are created when the version starts and link to the epic.
- Task statuses: `Pending`, `In Progress`, `Blocked`, `Completed`.
- Version statuses: `Planned`, `In Progress`, `In Review`, `Released`.
- Stop points (`chore/<version>-review-phase-N`, `chore/release-X.Y.Z`) add no functionality: they
  review, fix, and document.

### Branch History (`docs/history/<version>/`)

- Each branch pushed and ready for PR gets its own file.
- Name: `NN-type-name.md`, with `NN` as the global sequence number.
- Content: what was done, main changes, verification, PR and issue links, references.
- Update status (`Ready for PR`, `PR Open`, `Merged`) as it changes.

---

## 7. Gotchas — Rules

One file per finding. Do not group distinct problems.

- `00-...`: pending triage. Must not stay there permanently.
- `NNN-type-title.md`: open, in order of discovery. Number not reused.
- `99NN...`: resolved. On resolving `001`, rename to `991`.
- `type`: `gotcha`, `error`, or `trap`.
- Include: symptoms, reproduction, root cause, solution, verification, and references.
- On resolving: rename, document, and link from the task or ADR.
- Gotcha is archived in the version folder where it was found.

---

## 8. Domain Invariants

### Shipped v0.1.0

1. PATs live in `sessionStorage` only and are never logged or persisted to `localStorage`.
2. All API calls fail gracefully; rate limits offer Sandbox mode.
3. XP uses `floor(25 * ln(1 + delta_lines)) + 50 * n_pr`, with delta lines clamped to `[1, 2000]`.
4. Monster HP uses `base_severity * (1 + 0.15 * age_days)`, age capped at 60 days.
5. The canvas loop reads `useGameStore.getState()` and never triggers React re-renders.
6. All SFX are synthesized; there are no audio files.

### Target platform

7. `game-engine/` never imports React, the adapter, or browser storage.
8. `github-adapter/` never imports the engine or renders UI.
9. Dungeon seeds are deterministic for a repository ref.
10. In production, client and API share one origin; no CORS.
11. From v0.3, GitHub tokens never reach the browser; they are encrypted at rest.
12. From v0.3, the client never calls GitHub directly.
13. From v0.8, webhooks are verified by HMAC before parsing.
14. Every enemy keeps a `sourceUrl` for the Bestiary.

---

## 9. Commands

### v0.1.0 (current)

```bash
pnpm install
pnpm dev
pnpm build
pnpm preview
pnpm biome check --write .
pnpm typecheck
pnpm test
pnpm test:watch
```

### v0.3.0+ (workspace, after the migration)

```bash
pnpm --filter client dev
pnpm --filter server dev
pnpm --filter server prisma migrate dev
docker compose up -d postgres
pnpm build
pnpm start
```

Do not invent scripts or tools outside the approved stack.

---

## 10. Pre-Done Checklist

- [ ] `pnpm build`, `pnpm typecheck`, and `pnpm biome check --write .` pass.
- [ ] All acceptance criteria for the task are met.
- [ ] Tested at 360 px mobile and desktop viewports (or the current input target).
- [ ] New user-visible strings exist in both `en` and `es` locales.
- [ ] The engine does not trigger React re-renders.
- [ ] No external copyrighted audio files introduced.
- [ ] Documentation updated (history, roadmap, ADR or gotcha).
- [ ] Branch registered in `docs/history/<version>/` with issue and PR links.
- [ ] Commits in English, with exactly one `Co-authored-by` per branch.
- [ ] Branch updated with `dev`, pushed, and PR opened against `dev`.
- [ ] If version close: `package.json` updated, README current, and the release flow followed.
