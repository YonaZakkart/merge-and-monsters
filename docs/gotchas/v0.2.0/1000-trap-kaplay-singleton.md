# 1000 — Kaplay Cannot Be Re-Initialized by React Effects

**Type**: trap
**Status**: Resolved
**Version**: 0.2.0
**Date**: 2026-12-01
**Area**: engine

---

## Symptoms

In the Vite dev server the dungeon area was blank. The console reported:

```text
KAPLAY already initialized, you are calling kaplay() multiple times, it may lead bugs!
camPos is deprecated. Use setCamPos / getCamPos instead.
```

---

## Reproduction

1. Run `pnpm dev` and open the default URL.
2. Launch the sandbox.
3. React StrictMode invokes the engine effect twice: start, cleanup, start.

---

## Root Cause

- The first effect called `kaplay()`.
- StrictMode ran the cleanup, which called `game.quit()`.
- The second effect called `kaplay()` again. Kaplay keeps a module-global instance and warns when
  `kaplay()` is called twice. Its `quit()` is deferred to `frameEnd`, so the old instance still
  exists when the new one initializes, leaving the canvas blank.

Kaplay does not support safe re-initialization. It expects one instance per page.

---

## Solution

Keep a single engine instance on `globalThis` (which also survives Vite HMR):

- `startKaplayDungeon` reuses the existing game and calls `game.go('dungeon', 0)` with the new seed.
- `stopKaplayDungeon` switches to an empty `idle` scene instead of calling `quit()`.
- The scene reads the current seed from the shared engine state, so a new repository can reuse the
  same instance.
- `camPos` was replaced with `setCamPos`.

---

## Verification

- `pnpm dev` with StrictMode: no `KAPLAY already initialized` warning.
- The dungeon renders after launching the sandbox.
- Movement, attack, dash, and room switching respond.
- `?engine=legacy` still starts the v0.1 arena.

---

## References

- `src/game-engine/KaplayDungeon.ts`
- `src/App.tsx`
- `docs/history/v0.2.0/17-fix-kaplay-singleton.md`
