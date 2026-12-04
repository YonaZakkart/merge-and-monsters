# Roadmap — v0.1.0 to v1.0.0

**Current stable**: `0.6.0` (released 2026-12-04)
**In development**: `0.8.0` (planned)
**Integration branch**: `dev`
**Stable branch**: `main`
**Last updated**: 2026-12-01

---

## 1. Product Direction

Merge & Monsters starts as a gamified GitHub activity viewer. From v0.2 onward it becomes a real
16-bit action-RPG dungeon crawler:

- The GitHub repository is the **level generator**. Folders become rooms, commits become trash mobs,
  pull requests become elites and loot, and issues become bosses.
- The player moves, dashes, and fights in real time. Nothing is a static panel or an automatic turn.
- The telemetry layer stays isolated from the simulation. GitHub data produces a `DungeonSeed`,
  `EnemyBlueprint`, and `LootDrop` contract; the engine consumes it and never calls the GitHub API.
- A small server appears in v0.3 for OAuth, caching, persistence, and later webhooks. It serves the
  built client from the same origin, so there is no CORS and no split deployment.

The architecture split is documented in `docs/architecture/08-target-platform.md`.

---

## 2. Version Plan

| Version | Theme | Key milestone | Epic |
|---------|-------|---------------|------|
| `0.1.0` | Base prototype | GitHub connection, telemetry mapper, retro viewer | Released |
| `0.2.0` | Interactive core and rooms | 8-direction movement, real-time combat, procedural rooms, commit mobs, issue boss | [#14](https://github.com/YonaZakkart/merge-and-monsters/issues/14) |
| `0.3.0` | Full telemetry and PRs | Pull requests, boss archetypes by label, OAuth, ETag cache, server, first deployment | [#15](https://github.com/YonaZakkart/merge-and-monsters/issues/15) |
| `0.4.0` | RPG progression and account UX | GitHub identity/repo picker, stat tree, three Git skills, forge, co-author allies, developer passives | [#16](https://github.com/YonaZakkart/merge-and-monsters/issues/16) |
| `0.5.0` | Repository graph and debt biomes | Branches as rooms, PR gates, technical-debt biomes, graph minimap | [#58](https://github.com/YonaZakkart/merge-and-monsters/issues/58) |
| `0.6.0` | Persistence and bestiary | Multi-repo progression, bestiary linked to real URLs, chiptune audio | [#17](https://github.com/YonaZakkart/merge-and-monsters/issues/17) |
| `0.8.0` | Live sync | GitHub webhooks, CI/CD events, SSE stream | [#18](https://github.com/YonaZakkart/merge-and-monsters/issues/18) |
| `1.0.0` | Campaign and launch | Git Universe campaign, gamepad and touch, profile badge, final polish | [#19](https://github.com/YonaZakkart/merge-and-monsters/issues/19) |

### Version numbering

- Planned milestones: `0.2`, `0.4`, `0.5`, `0.6`, `0.8`, `1.0`.
- The gaps (`0.3`, `0.7`, `0.9`) are reserved for unplanned stabilization or hotfix releases.
  They are not milestones and do not get a roadmap folder unless they are needed.
- Every version folder is named with the full semantic version: `docs/roadmap/v0.2.0/`.
- Version bumps happen exactly once per release, in `chore/release-X.Y.Z`.

---

## 3. Release Process

```
main ──●───────────────────────────────●──────────────●─────────►
        \                             /              /
         \                     release merge        hotfix
          \                           /              /
dev ───────●────●────●────●────●─────●──────────────●───────────►
            \  /    \  /    \  /
          feature  fix    chore  ... (PRs target dev)
```

1. Work branches are cut from `dev` and opened as PRs **against `dev`**.
2. A version closes with `chore/release-X.Y.Z`, branched from `dev`. It bumps `package.json`, updates
   the README and docs, and runs the full regression.
3. The release branch merges into `dev`, then `dev` merges into `main` with a merge commit.
4. The tag `vX.Y.Z` is created on `main` after the merge, followed by a GitHub Release.
5. `main` is merged back into `dev` so both branches share the release commit.
6. A hotfix is cut from `main`, merged to `main`, tagged as a patch, then merged back into `dev`.

Rules:

- `main` only receives released versions. No feature work lands directly on `main`.
- `dev` is the integration branch. It may be unstable between releases.
- Both branches must be protected: no direct pushes, PR required, checks required.
- The release owner is the only one who merges `dev` into `main` and creates the tag.

ADR: `docs/adr/v0.2.0/09-dev-integration-branch.md`.

---

## 4. Issue Tracking

- Each version has exactly one **epic issue** (`epic`, `version:vX.Y`, `type:feature`).
- Executable tasks are tracked as issues when the version starts. Each task references its epic and
  carries an `area:*` label plus a `priority:*` label.
- Every branch names its issue in the PR body with `Closes #N` when it completes the issue.
- Labels, naming, and templates are defined in `docs/process/issues-and-labels.md`.

---

## 5. Dependency Graph

```
v0.1.0 released
   |
   v
v0.2.0 interactive core ──► v0.3.0 telemetry + server ──► v0.4.0 RPG + skills
                                                              |
                                                              v
                                              v0.6.0 persistence + bestiary
                                                              |
                                                              v
                                              v0.8.0 webhooks + live events
                                                              |
                                                              v
                                              v1.0.0 campaign + launch
```

v0.3 is the hard architectural gate: it introduces the server, OAuth, PostgreSQL, and the monorepo.
Nothing after v0.3 can ship without that foundation.

---

## 6. Guiding Principles

1. **Telemetry is content, not UI.** GitHub data generates seeds and blueprints; the engine decides
   how they are played.
2. **Determinism.** The same repository at the same commit produces the same dungeon seed.
3. **Graceful degradation.** No token, rate limit, or offline mode always falls back to Sandbox.
4. **One origin in production.** The server serves the API and the built client.
5. **Tokens never reach the browser** once OAuth lands in v0.3.
6. **Playable at every milestone.** Each version ends with a complete loop, not a half-built system.
7. **Documentation is part of the release.** Roadmap, architecture, ADRs, and issue links ship with
   the code.

---

## 7. Per-Version Roadmaps

| Version | Folder |
|---------|--------|
| 0.1.0 | `docs/roadmap/v0.1.0/README.md` (released) |
| 0.2.0 | `docs/roadmap/v0.2.0/README.md` |
| 0.3.0 | `docs/roadmap/v0.3.0/README.md` |
| 0.4.0 | `docs/roadmap/v0.4.0/README.md` |
| 0.6.0 | `docs/roadmap/v0.6.0/README.md` |
| 0.8.0 | `docs/roadmap/v0.8.0/README.md` |
| 1.0.0 | `docs/roadmap/v1.0.0/README.md` |

---

## 8. References

- `docs/architecture/08-target-platform.md` — module split and runtime topology
- `docs/process/issues-and-labels.md` — issue and label conventions
- `.kiro/steering/conventions.md` — branch, commit, and release rules
- `.kiro/steering/tech-stack.md` — approved stack per version
