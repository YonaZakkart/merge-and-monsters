# 17 — fix/0.2.0-kaplay-singleton

**Branch**: `fix/0.2.0-kaplay-singleton`
**Status**: PR Open
**PR**: https://github.com/YonaZakkart/merge-and-monsters/pull/27
**Owner**: Y
**Version**: 0.2.0
**Date**: 2026-12-01

---

## Objective

Fix the blank dungeon canvas in the Vite dev server caused by React StrictMode re-initializing
Kaplay, remove the deprecated camera call, and stop the favicon 404.

---

## Context

R16 made Kaplay the default. In `pnpm dev`, StrictMode runs the engine effect twice. The cleanup
called `quit()` and the second run called `kaplay()` again, which Kaplay does not support safely. The
canvas stayed blank and the console warned about multiple initialization and the deprecated
`camPos`.

---

## What Was Done

- Moved the engine instance to a `globalThis` singleton that survives StrictMode and Vite HMR.
- `startKaplayDungeon` now reuses the existing instance and switches to the `dungeon` scene with the
  current seed.
- `stopKaplayDungeon` switches to an empty `idle` scene instead of calling `quit()`.
- The dungeon scene reads the active seed from the shared engine state.
- Replaced `camPos` with `setCamPos`.
- Added `public/favicon.svg` and linked it from `index.html`.

---

## Main Changes

- `src/game-engine/KaplayDungeon.ts`: singleton, idle scene, `setCamPos`.
- `index.html`, `public/favicon.svg`: favicon.
- `docs/gotchas/v0.2.0/1000-trap-kaplay-singleton.md`: new.

---

## Verification

- [x] `pnpm dev` with StrictMode: no `KAPLAY already initialized` warning
- [x] Dungeon renders after launching the sandbox
- [x] Movement, attack, dash, and room switching respond
- [x] `?engine=legacy` still starts the v0.1 arena
- [x] `pnpm build`, `pnpm typecheck`, `pnpm biome check .`, `pnpm test` (135 tests)

---

## Gotchas

- `docs/gotchas/v0.2.0/1000-trap-kaplay-singleton.md`

---

## References

- Task: `docs/roadmap/v0.2.0/README.md` (T14)
- Previous branch: `docs/history/v0.2.0/16-fix-kaplay-default.md`
- Epic: [#14](https://github.com/YonaZakkart/merge-and-monsters/issues/14)
