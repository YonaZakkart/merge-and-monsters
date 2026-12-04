# 35 — feat/0.5.0-repo-graph

**Branch**: `feat/0.5.0-repo-graph`
**Status**: Merged
**PR**: #64
**Owner**: Y
**Version**: 0.5.0
**Date**: 2026-12-04

---

## Objective

T46–T50: replace the linear room spine with a branch/PR graph and add technical-debt biomes.

---

## What Was Done

- Pull requests now carry `baseRef` and `headRef` in client and server data.
- Dungeon generation uses PR head branches as rooms when available:
  - default branch is the hub
  - branch rooms connect to the hub
  - the boss room hangs off the last branch
  - no-PR repositories keep the folder-based fallback
- Open PR elites, merged PR loot, and dirty PR traps attach to their branch room.
- New technical-debt biomes:
  - `fix` / `hotfix` → **caves** (periodic poison damage)
  - `refactor` / `chore` → **swamp** (slower movement)
  - `test` → **wasteland** (mobs regenerate)
  - `docs` → **archives** (visual biome)
- Minimap renders the graph edges from the branch connections.
- Tests for branch rooms, biome mapping, PR placement, and existing generation.

---

## Verification

- [x] `pnpm -r typecheck`
- [x] `pnpm test` (177 client + 3 server tests)
- [x] `pnpm build`

---

## References

- Epic: [#58](https://github.com/YonaZakkart/merge-and-monsters/issues/58)
- Roadmap: `docs/roadmap/v0.5.0/README.md`
- Previous branch: `docs/history/v0.4.0/34-chore-release-0.4.0.md`
