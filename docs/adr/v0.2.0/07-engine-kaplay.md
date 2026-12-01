# 07 — Kaplay as the Game Engine

**Date**: 2026-12-01
**Status**: Accepted
**Version**: 0.2.0
**Area**: engine

---

## Context

The v0.1.0 engine is a custom canvas loop (`GameLoop.ts`) and renderer (`Renderer.ts`). It draws a
fixed arena, sprites, particles, floating numbers, and screen shake. It has no input, collisions,
tilemaps, camera, or scene graph.

v0.2.0 needs 8-direction movement, environment collisions, a scrolling camera, tile-based rooms,
telegraphed attacks, and dozens of entities. Building that from scratch is possible but consumes most
of the version's budget and adds physics bugs that are hard to test.

---

## Decision

Adopt **Kaplay** as the runtime for `game-engine/` from v0.2.0 onward.

- Kaplay owns the loop, input, collisions, tilemaps, camera, sprites, and scene transitions.
- React keeps the HUD and menus as an overlay above the canvas.
- Zustand remains the shared state boundary through a narrow engine bridge.
- The existing renderer and loop are retired after the migration.

---

## Rationale

- Kaplay provides tilemaps, area collisions, camera, input, and scene management out of the box.
- It is TypeScript-first and small enough for a browser game.
- It shortens the path to a playable v0.2.0 and reduces the risk of physics defects.
- The HUD stays in React, so the UI work already done is preserved.
- The engine remains replaceable: the bridge isolates Kaplay from the store and the adapter.

---

## Alternatives Considered

- **Custom ECS in TypeScript.** Maximum control and no new dependency, but physics, tilemaps, and
  camera would be written from scratch. Rejected for v0.2 due to schedule risk.
- **Phaser 3.** Mature and complete, but heavier and with a larger conceptual surface than needed.
  Rejected as the default; it remains a fallback if Kaplay blocks.
- **React Three Fiber.** 3D-oriented and heavy for a 2D pixel-art game. Rejected.

---

## Consequences

- `src/engine/GameLoop.ts` and `src/engine/Renderer.ts` are replaced by Kaplay scenes.
- The canvas mount point in `App.tsx` changes; the React HUD stays.
- Frame-level state lives inside Kaplay objects, not in the store.
- Tests split into pure combat/generation functions and scene smoke tests.
- Bundle size increases; the vendor chunk is reviewed in the performance task.
- The engine version is pinned and upgraded deliberately.

---

## Migration Plan

1. Spike: mount a Kaplay scene in the existing canvas slot and read the store (T14).
2. Port the player, one mob, and the arena.
3. Port rooms, camera, and collisions (T15–T17).
4. Port combat feedback: particles, floating numbers, hit-stop, shake (T17).
5. Remove the old loop and renderer once parity is verified.

---

## References

- `docs/architecture/08-target-platform.md`
- `docs/architecture/10-combat-and-entities.md`
- `docs/roadmap/v0.2.0/README.md`
