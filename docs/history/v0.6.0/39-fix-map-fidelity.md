# 39 — fix/0.6.1-map-fidelity

**Branch**: `fix/0.6.1-map-fidelity`
**Status**: Merged
**PR**: #72
**Owner**: Y
**Version**: 0.6.1
**Date**: 2026-12-04

---

## Objective

Make the dungeon map reflect the repository branch/PR graph, reveal it progressively, and spawn one
mob per branch commit.

---

## What Was Done

- Repo data now carries `defaultBranch` and `branchCommits`.
- Server fetches the default branch and commit counts per PR head branch.
- Generator builds rooms from PR head/base branches:
  - default branch is the hub
  - head → base edges follow the PR graph
  - branches without PR edges connect to the hub
- Branch rooms spawn exactly one mob per commit (capped at 40); 30 commits → 30 mobs.
- Minimap uses a BFS layout by graph depth instead of a fixed snake.
- Minimap only reveals visited rooms, the current room, and their direct neighbors.

---

## Verification

- [x] `pnpm -r typecheck`
- [x] `pnpm test` (client + server)
- [x] `pnpm build`
- [x] Generator test: 30 branch commits → 30 mobs and head/base connection

---

## References

- Previous branch: `docs/history/v0.6.0/38-chore-release-0.6.0.md`
- Roadmap: `docs/roadmap/v0.5.0/README.md`
