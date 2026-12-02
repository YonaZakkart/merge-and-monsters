# 1001 — Store Pending Events Only Have a Legacy Drainer

**Type**: trap
**Status**: Resolved
**Version**: 0.2.0
**Date**: 2026-12-01
**Area**: engine

---

## Symptoms

`pendingEvents` grows without bound while playing the Kaplay dungeon. Nothing visible breaks at
first, but the array keeps every combat event for the whole session.

---

## Root Cause

`pendingEvents` exists for the v0.1 arena loop: `GameLoop.renderFrame` calls `drainCombatEvents()`
and turns events into particles, floating numbers, and SFX. The Kaplay engine visualizes combat
locally and never drains the store queue.

Store actions used by the Kaplay bridge (`simulateIssueClose`, for example) still append events, so
they accumulate.

---

## Solution

- Engine-driven actions (`damageHero`, `awardLoot`, `damageActiveMonster`) update the hero and
  combat log directly and do not append to `pendingEvents`; the Kaplay scene already draws the
  feedback.
- The Kaplay scene drains `pendingEvents` every frame and turns them into floating text, so sandbox
  actions that reuse legacy events are visualized and the queue cannot grow.
- The legacy arena continues to drain its own events.

---

## Verification

- Defeating a boss in the Kaplay preview leaves `pendingEvents` empty.
- HUD, combat log, XP, and gold still update.
- The legacy arena continues to drain its own events.

---

## References

- `src/game-engine/KaplayDungeon.ts`
- `src/store/useGameStore.ts`
- `docs/history/v0.2.0/19-feature-combat-core.md`
