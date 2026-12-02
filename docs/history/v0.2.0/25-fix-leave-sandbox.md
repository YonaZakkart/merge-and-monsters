# 25 — fix/0.2.0-leave-sandbox

**Branch**: `fix/0.2.0-leave-sandbox`
**Status**: PR Open
**PR**: https://github.com/YonaZakkart/merge-and-monsters/pull/44
**Owner**: Y
**Version**: 0.2.0
**Date**: 2026-12-01

---

## Objective

Fix issue #43: the persisted sandbox trapped the player in the dungeon with no way back to the
repository connect modal.

---

## What Was Done

- Added `disconnect` to the store: clears the run, closes the dungeon, drops the PAT from
  `sessionStorage`, and persists `connected: false`.
- Added a **Change repository** button in the header while connected.
- Locales: `app.changeRepo` in English and Spanish.
- Store test for the disconnect state and persistence.
- App test: launch sandbox, change repository, modal returns, Kaplay stops.

---

## Main Changes

- `src/store/useGameStore.ts`: `disconnect`.
- `src/App.tsx`: header button.
- Locales and tests.

---

## Verification

- [x] `pnpm build` passed
- [x] `pnpm typecheck` passed
- [x] `pnpm biome check .` passed
- [x] `pnpm test` passed (166 tests)
- [x] Playwright: sandbox -> Change repository -> connect modal, no console errors
- [x] Reload after disconnect keeps `connected: false` and shows the modal

---

## Gotchas

None.

---

## References

- Issue: [#43](https://github.com/YonaZakkart/merge-and-monsters/issues/43)
- Previous branch: `docs/history/v0.2.0/24-feature-performance.md`
