# 19 — feature/0.2.0-combat-core

**Branch**: `feature/0.2.0-combat-core`
**Status**: PR Open
**PR**: https://github.com/YonaZakkart/merge-and-monsters/pull/31
**Owner**: Y
**Version**: 0.2.0
**Date**: 2026-12-01

---

## Objective

Complete T17: make combat feel responsive and connect it to the store. Commit mobs now fight back,
the dash grants i-frames, hits freeze the action briefly, and defeats award XP and gold.

---

## What Was Done

- Added `EnemyBlueprint.xp` and `.gold`; commit mobs scale both with diff size.
- Added store actions:
  - `damageHero(damage, monsterName)` reduces HP, logs the hit, and restores HP on defeat.
  - `awardLoot(xp, gold, monsterName)` awards XP and gold, logs the defeat, and logs level ups.
- Commit mobs chase until 30 px and melee every 1.2 s for 3–25 damage.
- Dash grants 300 ms of i-frames and a translucent hero flash.
- Every landed hit triggers a 50 ms hit-stop; critical hits double damage and shake harder.
- Attacks have a 0.35 s cooldown and a 15% crit chance.
- Defeated mobs show `DEFEATED` and `+XP +G` floating text and update the HUD/log.
- `notifyBossDefeated` drains the legacy event queue so Kaplay sessions do not accumulate events.
- Added a combat screenshot and updated the README.

---

## Main Changes

- `src/shared/contracts.ts`: mob XP and gold.
- `src/github-adapter/dungeon.ts`: reward scaling.
- `src/store/useGameStore.ts`: `damageHero`, `awardLoot`.
- `src/game-engine/KaplayDungeon.ts`: mob attacks, hit-stop, i-frames, crits, attack cooldown, loot.
- `src/game-engine/bridge.ts`: drain legacy events after boss defeat.
- Locales: `combat.mobDefeated`, `combat.heroDefeated`.
- Tests: store damage/loot and mob reward fields.

---

## Verification

- [x] `pnpm build` passed
- [x] `pnpm typecheck` passed
- [x] `pnpm biome check .` passed
- [x] `pnpm test` passed (144 tests)
- [x] Playwright dev server: mob defeated, XP 693 -> 842, gold 0 -> 5, HP 463 -> 425 after two hits
- [x] Combat log shows the defeat, loot, and monster attacks
- [x] No console errors

---

## Known Gaps

- Code Shards and their HUD counter are still pending (T18/T20).
- Boss telegraphs and phases are pending (T19).
- Hero defeat resets the room and restores HP; a run summary screen is future work.

---

## Gotchas

- `docs/gotchas/v0.2.0/1001-trap-kaplay-pending-events.md`

---

## References

- Task: `docs/roadmap/v0.2.0/README.md` (T17)
- Epic: [#14](https://github.com/YonaZakkart/merge-and-monsters/issues/14)
- Previous branch: `docs/history/v0.2.0/18-feature-doors.md`
