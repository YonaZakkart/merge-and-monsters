# 1002 — Sandbox Buttons Stay Disabled in Kaplay Mode

**Type**: trap
**Status**: Resolved
**Version**: 0.2.0
**Date**: 2026-12-01
**Area**: engine

---

## Symptoms

After one **Simulate Commit** in the Kaplay dungeon, all sandbox buttons stayed disabled. The
`attacking` store flag was true and nothing cleared it.

---

## Root Cause

`simulateCommit` and `simulatePrMerge` set `attacking: true` so the v0.1 arena can play the attack
animation. Only `GameLoop.renderFrame` clears the flag when the animation ends. The Kaplay engine
does not run that loop, so the flag never returned to false.

---

## Solution

The Kaplay scene drains `pendingEvents` every frame and clears `attacking` after processing them:

```ts
if (readGameState().attacking) readGameState().setAttacking(false);
```

This re-enables the sandbox controls without affecting the legacy arena, which still clears the flag
through its own animation.

---

## Verification

- Simulate Commit followed by Simulate Issue Close works in the Kaplay preview.
- The legacy arena still clears `attacking` after its attack animation.
- No React re-render loop: the flag is set once per action and cleared once.

---

## References

- `src/game-engine/KaplayDungeon.ts`
- `src/components/SandboxControls.tsx`
- `src/store/useGameStore.ts`
