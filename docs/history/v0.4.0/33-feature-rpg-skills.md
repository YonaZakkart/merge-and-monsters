# 33 — feat/0.4.0-rpg-skills

**Branch**: `feat/0.4.0-rpg-skills`
**Status**: Merged
**PR**: pending
**Owner**: Y
**Version**: 0.4.0
**Date**: 2026-12-04

---

## Objective

Complete the v0.4.0 RPG layer: repository-derived level and passives, forge stats, energy, three Git
skills, co-author allies, and HUD polish.

---

## What Was Done

- Repository-derived hero level and developer passives:
  - activity, issue health, README/CI/tests, open-PR chaos
  - XP, gold, damage reduction, and max HP modifiers
- Forge panel: spend Code Shards on damage, attack speed, defense, and energy.
- Energy bar and skill bar with cooldowns.
- Three Git skills in the Kaplay scene:
  - **1 — Git Revert**: rewind ~2 seconds and heal 15% max HP.
  - **2 — Force Push**: cone knockback and damage.
  - **3 — Cherry-Pick**: nearest-target strike and small heal.
- Stats affect attack damage, attack speed, and max energy.
- Co-authored commits produce up to three allies that damage the boss automatically.
- HUD now shows forge stats, passives, energy, and skills.

---

## Verification

- [x] `pnpm -r typecheck`
- [x] `pnpm test` (client + server)
- [x] `pnpm build`

---

## Known Gaps

- Skills use simplified geometry and effects; a deeper balance pass can follow.
- Allies are stationary visual companions that auto-attack the boss.
- Inventory is represented by the forge/stat panel; item slots are deferred.

---

## References

- Epic: [#16](https://github.com/YonaZakkart/merge-and-monsters/issues/16)
- Roadmap: `docs/roadmap/v0.4.0/README.md`
- Previous branch: `docs/history/v0.4.0/32-feature-account-ux.md`
