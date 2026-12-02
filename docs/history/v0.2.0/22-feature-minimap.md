# 22 — feature/0.2.0-minimap

**Branch**: `feature/0.2.0-minimap`
**Status**: PR Open
**PR**: https://github.com/YonaZakkart/merge-and-monsters/pull/37
**Owner**: Y
**Version**: 0.2.0
**Date**: 2026-12-01

---

## Objective

Complete T20: add the minimap and finish the HUD wiring for health, Code Shards, and the boss bar.

---

## What Was Done

- Added `currentRoomId` and `visitedRoomIds` to the store plus an `enterRoom` action.
- Connect, sandbox launch, and sandbox rehydration initialize the first room as visited.
- The Kaplay scene calls `enterRoom` on every room build, so the minimap updates once per transition.
- Added `buildMinimapLayout`: a compact two-column snake layout with deduplicated edges.
- Added the `Minimap` component:
  - Bright gold ring for the current room.
  - Gold for visited rooms, red for the boss, dark gray for unexplored.
  - SVG `<title>` exposes room path, biome, boss flag, and current flag.
- Placed the minimap below `HeroHud` in the left panel.
- Locales: `hud.minimap`, `hud.minimapLabel`.
- Tests for layout, store room tracking, and the component.

---

## Main Changes

- `src/game-engine/generation/minimap.ts` and tests: new.
- `src/components/Minimap.tsx` and tests: new.
- `src/store/useGameStore.ts`: room state and `enterRoom`.
- `src/game-engine/KaplayDungeon.ts`: enter-room notification.
- `src/App.tsx`: minimap in the aside.
- Locales, README, architecture 06, screenshot.

---

## Verification

- [x] `pnpm build` passed
- [x] `pnpm typecheck` passed
- [x] `pnpm biome check .` passed
- [x] `pnpm test` passed (160 tests)
- [x] Playwright dev server: room 1 to room 2, minimap shows two visited nodes, current ring, and the boss node
- [x] No console errors

---

## Gotchas

None.

---

## References

- Task: `docs/roadmap/v0.2.0/README.md` (T20)
- Epic: [#14](https://github.com/YonaZakkart/merge-and-monsters/issues/14)
- Previous branch: `docs/history/v0.2.0/21-feature-boss-patterns.md`
