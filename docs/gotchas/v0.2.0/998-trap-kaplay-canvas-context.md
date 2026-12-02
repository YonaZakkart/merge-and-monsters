# 998 — Kaplay Cannot Reuse a Canvas with a 2D Context

**Type**: trap
**Status**: Resolved
**Version**: 0.2.0
**Date**: 2026-12-01
**Area**: engine

---

## Symptoms

With `?engine=kaplay`, the dungeon preview stayed blank and the console reported:

```text
Cannot read properties of null (reading 'viewport')
```

The app silently fell back to the legacy arena.

---

## Reproduction

1. Load the app without a connected repository.
2. The legacy `GameLoop` starts and calls `canvas.getContext('2d')`.
3. Launch the sandbox so the Kaplay preview starts on the same canvas.
4. Kaplay tries to create a WebGL context on a canvas that already has a 2D context.

---

## Root Cause

A canvas element can only have one rendering context type. Once `getContext('2d')` succeeds,
`getContext('webgl2')` returns `null`, and Kaplay fails while reading the missing viewport.

---

## Solution

When `?engine=kaplay` is active, do not start the legacy loop before the dungeon seed exists. The
canvas stays untouched until Kaplay takes it over:

```ts
if (USE_KAPLAY_ENGINE) {
  if (!dungeonSeed) return;
  if (startKaplayDungeon(canvas, dungeonSeed)) {
    return () => stopKaplayDungeon();
  }
  return;
}
```

The legacy path remains the default and keeps its 2D context.

---

## Verification

- Playwright loads `?engine=kaplay`, launches the sandbox, and reports no console errors.
- The preview renders rooms, the player, mobs, and the boss room.

---

## References

- `src/App.tsx`
- `src/game-engine/KaplayDungeon.ts`
- `docs/roadmap/v0.2.0/README.md`
