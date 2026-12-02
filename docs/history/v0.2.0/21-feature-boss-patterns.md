# 21 — feature/0.2.0-boss-patterns

**Branch**: `feature/0.2.0-boss-patterns`
**Status**: PR Open
**PR**: https://github.com/YonaZakkart/merge-and-monsters/pull/35
**Owner**: Y
**Version**: 0.2.0
**Date**: 2026-12-01

---

## Objective

Complete T19: issue bosses now telegraph attacks, switch phases, and have a defeat path.

---

## What Was Done

- Added `src/game-engine/combat/boss.ts` with pure boss rules: phase from HP, attack interval,
  telegraph duration, pattern alternation, charge lane geometry, lane hit detection, and acid pool
  positions.
- Bosses alternate two patterns:
  - **Charge lane**: 42 px lane from boss to player, telegraphed for 0.75 s / 0.55 s, then 18 / 26
    damage if the player is inside.
  - **Acid pools**: 3 / 5 telegraph circles, then 3.2 s pools that tick 8 / 12 damage every 0.9 s.
- Phase 2 at 50% HP: faster attacks, shorter telegraphs, more pools, and 0.7 s of immunity with a
  `PHASE 2` callout.
- The boss label shows HP and phase; the bar shrinks on every hit.
- Defeat clears telegraphs and hazards, shows `DEFEATED`, leaves a gold chest, and closes the issue
  through the store.
- Boss rooms no longer generate pillars, so the patterns have room to resolve.
- Added a `?room=N` debug entry point for testing specific rooms.

---

## Main Changes

- `src/game-engine/combat/boss.ts` and tests: new.
- `src/game-engine/KaplayDungeon.ts`: boss AI, telegraphs, hazards, phase transition, chest.
- `src/game-engine/generation/rooms.ts`: no pillars in boss rooms.
- `src/App.tsx`, `KaplayDungeon.ts`: `?room=` initial room.
- README and architecture docs; boss screenshot.

---

## Verification

- [x] `pnpm build` passed
- [x] `pnpm typecheck` passed
- [x] `pnpm biome check .` passed
- [x] `pnpm test` passed (153 tests)
- [x] Playwright dev server: boss at 750 HP reached phase 2 at 302 HP, label `phase 2`
- [x] Charge hit for 18 damage; acid pools ticked 8 and 12 damage
- [x] Boss defeated, gold 0 -> 10, combat log recorded the issue close, gold chest rendered
- [x] No console errors

---

## Gotchas

None.

---

## References

- Task: `docs/roadmap/v0.2.0/README.md` (T19)
- Epic: [#14](https://github.com/YonaZakkart/merge-and-monsters/issues/14)
- Previous branch: `docs/history/v0.2.0/20-feature-code-shards.md`
