# 24 — feature/0.2.0-performance

**Branch**: `feature/0.2.0-performance`
**Status**: PR Open
**PR**: https://github.com/YonaZakkart/merge-and-monsters/pull/41
**Owner**: Y
**Version**: 0.2.0
**Date**: 2026-12-01

---

## Objective

Complete T22: verify the 60 FPS target with 30 mobs, review the Kaplay bundle, and run the final
regression before the v0.2.0 release.

---

## What Was Done

- Added `?stress=N` (up to 60) to spawn extra free mobs and show an in-canvas FPS counter.
- Added a `window.__mmFps` debug value for automated measurements.
- Added deterministic stress spawn points and free stress mobs with tests.
- Optimized room rendering:
  - The floor is one rectangle instead of one object per tile.
  - Wall tiles are merged into horizontal static runs, reducing static bodies and draw calls.
- Split Kaplay into its own Vite chunk (`kaplay-*.js`, 189.6 kB / 69.6 kB gzip) so the main chunk is
  273.1 kB / 87.5 kB gzip.
- Measured the stress mode with Playwright: 60 FPS engine and rAF with 30 mobs.

---

## Main Changes

- `src/game-engine/generation/stress.ts` and tests: new.
- `src/game-engine/KaplayDungeon.ts`: stress mobs, FPS label, floor and wall optimizations.
- `src/App.tsx`: `?stress` parameter.
- `vite.config.ts`: `kaplay` manual chunk.
- README, roadmap, architecture performance note.

---

## Verification

- [x] `pnpm build` passed
- [x] `pnpm typecheck` passed
- [x] `pnpm biome check .` passed
- [x] `pnpm test` passed (164 tests)
- [x] Playwright baseline (`stress=0`): 59 rAF FPS
- [x] Playwright 10 stress mobs: 58 FPS
- [x] Playwright 30 stress mobs: 60 engine FPS / 60 rAF FPS after the optimizations
- [x] No console errors

---

## Gotchas

None.

---

## References

- Task: `docs/roadmap/v0.2.0/README.md` (T22)
- Epic: [#14](https://github.com/YonaZakkart/merge-and-monsters/issues/14)
- Previous branch: `docs/history/v0.2.0/23-feature-sandbox-integration.md`
