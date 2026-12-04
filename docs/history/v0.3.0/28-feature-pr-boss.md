# 28 — feat/0.3.0-pr-boss

**Branch**: `feat/0.3.0-pr-boss`
**Status**: Merged
**PR**: #50
**Owner**: Y
**Version**: 0.3.0
**Date**: 2026-12-04

---

## Objective

T28–T30: pull requests become elites, loot, and traps, and issue bosses gain label archetypes.

---

## What Was Done

- Added `LootDrop`, `elite`, `loot`, and `traps` to the room contract.
- Generator mapping:
  - Open PRs spawn an elite that blocks the room exit.
  - Dirty open PRs (`mergeable: false`) add spike traps.
  - Merged PRs leave gold or Code Shard loot.
- The Kaplay scene spawns elites, blocks doors while an elite lives, lets the player pick up loot, and
  damages the player on traps.
- Added `bossProfile` archetype modifiers: the wraith is faster, the slime is softer, the mystery
  crawler is slower, and the training dummy is weak.
- Sandbox data includes open and dirty PRs; the store forwards merged/open PRs to the generator.
- Tests for PR mapping, boss profiles, and existing generation.

---

## Verification

- [x] `pnpm -r typecheck`
- [x] `pnpm test` (168 tests)
- [x] `pnpm build`

---

## References

- Roadmap: `docs/roadmap/v0.3.0/README.md` (T28–T30)
- Epic: [#15](https://github.com/YonaZakkart/merge-and-monsters/issues/15)
- Previous branch: `docs/history/v0.3.0/27-chore-monorepo.md`
