# 23 — feature/0.2.0-sandbox-integration

**Branch**: `feature/0.2.0-sandbox-integration`
**Status**: PR Open
**PR**: https://github.com/YonaZakkart/merge-and-monsters/pull/39
**Owner**: Y
**Version**: 0.2.0
**Date**: 2026-12-01

---

## Objective

Complete T21: make the sandbox mock events drive the live dungeon and use the store as the boss
source of truth.

---

## What Was Done

- Added `damageActiveMonster(damage)` to the store: reduces boss HP, returns whether it was defeated,
  awards gold, advances the issue queue, and logs the defeat.
- The boss room now reads `store.activeMonster` for name and HP instead of the fixed seed boss.
- Player boss hits call `damageActiveMonster`, so the HUD, combat log, and engine bar stay in sync.
- The Kaplay scene syncs boss HP from the store every frame; if the active issue changes, it rebuilds
  the boss room with the next issue.
- The engine drains `pendingEvents` every frame and turns them into floating text, so sandbox
  actions are visible in any room.
- Cleared the `attacking` flag in Kaplay mode so sandbox buttons re-enable after an action.
- Removed the unused bridge helper; the engine now owns event draining.

---

## Main Changes

- `src/store/useGameStore.ts`: `damageActiveMonster`.
- `src/game-engine/KaplayDungeon.ts`: boss source, sync, rebuild, event drain, attack flag.
- `src/game-engine/bridge.ts`: read-only bridge.
- Store test for boss damage/advance.
- Gotcha 1002; roadmap T21; README and architecture updates.

---

## Verification

- [x] `pnpm build` passed
- [x] `pnpm typecheck` passed
- [x] `pnpm biome check .` passed
- [x] `pnpm test` passed (161 tests)
- [x] Playwright dev server: Simulate Commit changed XP 693 -> 763 and damaged the boss
- [x] Simulate Issue Close awarded 10 gold and rebuilt the boss room with the next issue (413/413)
- [x] No console errors

---

## Gotchas

- `docs/gotchas/v0.2.0/1002-trap-attacking-flag-kaplay.md`

---

## References

- Task: `docs/roadmap/v0.2.0/README.md` (T21)
- Epic: [#14](https://github.com/YonaZakkart/merge-and-monsters/issues/14)
- Previous branch: `docs/history/v0.2.0/22-feature-minimap.md`
