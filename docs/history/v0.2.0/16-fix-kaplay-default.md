# 16 — fix/0.2.0-kaplay-default

**Branch**: `fix/0.2.0-kaplay-default`
**Status**: PR Open
**PR**: https://github.com/YonaZakkart/merge-and-monsters/pull/25
**Owner**: Y
**Version**: 0.2.0
**Date**: 2026-12-01

---

## Objective

Make the interactive Kaplay dungeon the default experience so the new controls work without a query
flag, keep the v0.1 arena available for comparison, and guarantee keyboard focus.

---

## Context

R15 mounted Kaplay behind `?engine=kaplay` and kept the legacy arena as the default. Users opening
the normal URL saw the old static arena, where WASD, Space, Shift, Q, and E do nothing. The controls
were not broken; the new engine was hidden behind a flag.

---

## What Was Done

- Kaplay is now the default engine for connected sessions.
- The v0.1 arena remains available with `?engine=legacy`.
- The canvas is focusable (`tabIndex={0}`) and receives focus after the engine starts, so keyboard
  input works immediately after launching the sandbox or connecting.
- Added an engine error overlay when Kaplay cannot start, with `app.engineError` in English and
  Spanish.
- Updated the public README with the dungeon controls, the legacy flag, and a dungeon screenshot.
- Updated `App.test` for both engines: default Kaplay start, legacy arena start, focus, and error
  paths.

---

## Main Changes

- `src/App.tsx`: default Kaplay, `?engine=legacy`, canvas focus, error overlay.
- `src/App.test.tsx`: both engine modes and the error path.
- `src/lib/i18n/locales/en.json`, `es.json`: `app.engineError`.
- `README.md`: version, dungeon controls, legacy flag, screenshot.
- `docs/screenshots/04-dungeon.png`: new.

---

## Verification

- [x] `pnpm build` passed
- [x] `pnpm typecheck` passed
- [x] `pnpm biome check .` passed
- [x] `pnpm test` passed (135 tests)
- [x] Playwright: default URL + sandbox, movement without clicking the canvas
- [x] Playwright: `?engine=legacy` still starts the arena

---

## Gotchas

None.

---

## References

- Task: `docs/roadmap/v0.2.0/README.md` (T14)
- Previous branch: `docs/history/v0.2.0/15-feature-interactive-core.md`
- Epic: [#14](https://github.com/YonaZakkart/merge-and-monsters/issues/14)
