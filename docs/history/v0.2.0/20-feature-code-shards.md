# 20 — feature/0.2.0-code-shards

**Branch**: `feature/0.2.0-code-shards`
**Status**: PR Open
**PR**: https://github.com/YonaZakkart/merge-and-monsters/pull/33
**Owner**: Y
**Version**: 0.2.0
**Date**: 2026-12-01

---

## Objective

Complete T18: Code Shards as the third mob reward, visible in the HUD and combat log, and groups of
at least two mobs per room.

---

## What Was Done

- Added `shards` to `HeroState`, the initial hero, persistence, and `awardLoot`.
- Added `shards` to `EnemyBlueprint`; commit mobs scale shards with diff size (1–10) and generic mobs
  drop 1.
- Rooms now guarantee at least two mobs, so commit packs appear as groups.
- `awardLoot(xp, gold, shards, monsterName)` updates the hero and logs the full reward.
- HUD shows **Code Shards** next to gold.
- Locales: `hud.shards` and the expanded `combat.mobDefeated` string in English and Spanish.
- Persisted heroes from before the change default `shards` to 0.
- Updated the combat screenshot with the new HUD and shard log.

---

## Main Changes

- `src/shared/contracts.ts`: mob shards.
- `src/types/index.ts`: `HeroState.shards`.
- `src/github-adapter/dungeon.ts`: shard rewards and minimum group size.
- `src/store/useGameStore.ts`: `awardLoot` shards, persisted default.
- `src/components/HeroHud.tsx`: shards display.
- `src/game-engine/KaplayDungeon.ts`: shard loot and floating text.
- Locales and tests.

---

## Verification

- [x] `pnpm build` passed
- [x] `pnpm typecheck` passed
- [x] `pnpm biome check .` passed
- [x] `pnpm test` passed (144 tests)
- [x] Playwright dev server: Code Shards 0 → 5, gold 0 → 6, XP 693 → 847, HP 463 → 441
- [x] Combat log shows `+4 shards` and `+1 shards` entries
- [x] Every non-boss room generates at least two mobs

---

## Gotchas

None.

---

## References

- Task: `docs/roadmap/v0.2.0/README.md` (T18)
- Epic: [#14](https://github.com/YonaZakkart/merge-and-monsters/issues/14)
- Previous branch: `docs/history/v0.2.0/19-feature-combat-core.md`
