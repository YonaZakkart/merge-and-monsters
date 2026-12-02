# Combat and Entities

**Last updated**: 2026-12-01
**Status**: Target — v0.2.0 core, extended through v1.0
**Related**: ADR 07, `docs/architecture/08-target-platform.md`

---

## 1. Purpose

Define the real-time combat model, the entity taxonomy, and how GitHub entities become enemies,
allies, loot, and bosses.

---

## 2. Engine

- Runtime: **Kaplay** inside `game-engine/`.
- The engine owns the requestAnimationFrame loop, input, collisions, camera, tilemaps, and sprites.
- React renders the HUD as an overlay above the canvas. It never drives the frame loop.
- The store bridge translates engine events into store actions and reads run state on demand.

Kaplay scenes:

| Scene | Purpose |
|-------|---------|
| `boot` | Load sprites, audio, and the seed |
| `dungeon` | Exploration, rooms, mobs, and elites |
| `boss` | Boss arena with phases and telegraphs |
| `forge` | Between-room upgrades (v0.4) |
| `gameover` | Run summary and retry |

---

## 3. Entity Taxonomy

| Entity | Source | Role |
|--------|--------|------|
| Player | Local | Movement, attack, dash, skills |
| CommitMob | Commits | Trash mobs in packs |
| ElitePR | Open PRs (v0.3) | Room gate mini-boss |
| Boss | Issues | Dungeon boss |
| Ally | `Co-authored-by` (v0.4) | Temporary NPC companion |
| Projectile | Player or boss | Ranged attacks |
| Hazard | PR state, CI, issue age | Traps and pools |
| Pickup | Loot drops | Gold, shards, health, buffs |
| Totem | Necromancer boss | Destructible summon anchor |

Every entity has a stable `id`, a `sourceUrl` when it comes from GitHub, and a `blueprint` reference
for the Bestiary.

---

## 4. Player

### Movement

- 8 directions with normalized diagonal speed.
- Acceleration and friction for a responsive but weighty feel.
- Collisions against walls, doors, and obstacles using Kaplay's area components.
- Room transitions through doors; doors close during combat.

### Combat

- Primary attack: a short arc hitbox in the facing direction.
- Weapon class from the repository language changes the arc shape and damage type.
- Every landed hit freezes movement for about 50 ms; critical hits double damage and shake harder.
- Dash: short burst with 300 ms of i-frames, a cooldown, and a translucent hero flash.
- Damage numbers float on every hit.

### Damage formula

```text
damage = (baseDamage + weaponBonus) * critMultiplier * armorFactor
armorFactor = 1 - armor / (armor + 50)
```

Values are pure functions in `systems/combat.ts` and covered by unit tests.

---

## 5. Commit Mobs

- Spawn in packs of 2–5 per room.
- Size and HP scale with `additions + deletions`.
- Behavior: chase until 30 px, then melee every 1.2 s for 3–25 damage; dashing through avoids the hit.
- Drop XP, gold, and Code Shards on defeat; shards scale with diff size and are capped at 10.
- Commit messages with `Co-authored-by` produce ally blueprints instead of extra mobs (v0.4).
- Elite variants appear in `tests` and `ci` rooms.

---

## 6. Pull Requests (v0.3)

| State | Entity | Behavior |
|-------|--------|----------|
| Open | ElitePR | Blocks the exit; must be defeated to open the door |
| Draft | Dormant ElitePR | Sleeps until the room is cleared, then wakes |
| Merged | Loot altar | Grants a weapon, passive, or shards based on language and tests |
| Dirty (`mergeable: false`) | Hazard | Spawns spike traps around the room |
| Closed unmerged | Debris | Small gold pickup, no fight |

Loot table bias:

| Signal | Reward |
|--------|--------|
| TypeScript | Armor penetration |
| Tests changed | Temporary shield |
| Documentation only | Code Shard bonus |
| CI configuration | Energy regeneration |
| Large diff | Heavy weapon with slower attack |

---

## 7. Bosses by Label

| Labels | Archetype | Phases | Patterns |
|--------|-----------|--------|----------|
| `bug`, `critical` | Poison horror | 2 | Acid pools; regeneration unless pressured |
| `enhancement`, `feature` | Armored golem | 3 | Frontal armor; charge; vulnerable back after dash |
| `documentation`, `help wanted` | Necromancer | 2 | Summons old commit mobs; totems must be destroyed |
| `security` | Warden | 3 | Laser sweeps; shield phase; telegraphed cones |
| No matching label | Mystery crawler | 2 | Generic dash and projectile patterns |

Implemented patterns:

- **Charge lane**: a 42 px lane from the boss to the player is telegraphed for 0.75 s in phase 1 and
  0.55 s in phase 2, then deals 18 or 26 damage if the player is inside it. Dashing through avoids it.
- **Acid pools**: three telegraph circles in phase 1 and five in phase 2 mark the player position and
  nearby spots; after the telegraph, pools live for 3.2 s and tick 8 or 12 damage every 0.9 s.

Rules:

- Every attack is telegraphed on the floor for at least 550 ms.
- Phase 2 starts at 50% HP: faster attacks, shorter telegraphs, more pools, and 0.7 s of immunity.
- Boss HP uses `baseHp * (1 + 0.15 * min(ageDays, 60))`.
- Defeat awards gold, a guaranteed item, and a Bestiary entry; the current build leaves a gold chest.
- The boss room has no pillars so the patterns have room to resolve.
- The boss bar appears only when the boss room door opens.
- Boss HP comes from `store.activeMonster`; player hits and sandbox actions share it. If the active
  issue changes, the boss room rebuilds with the next issue.

---

## 8. Git Skills (v0.4)

| Skill | Effect | Counterplay |
|-------|--------|-------------|
| Git Revert | Rewind to the position 2 seconds ago; heal 30% of damage taken in that window | Long cooldown; does not rewind boss damage |
| Force Push | Cone knockback; wall impact deals bonus damage and stuns | High energy cost; useless in open rooms |
| Cherry-Pick | Precision strike that steals one active buff for 6 seconds | Single target; short range |

Skills are dispatched through the same action map as keyboard, gamepad, and touch input.

---

## 9. Allies (v0.4)

- One ally per unique co-author email, capped at three.
- Allies spawn at boss entry and despawn on victory, defeat, or room exit.
- They attack automatically with a cooldown and cannot be damaged.
- Their damage scales with the commit size that introduced them.
- Bots and noreply addresses are ignored.

---

## 10. Events to the Store

| Event | Payload | Store action |
|-------|---------|--------------|
| `combat.damage` | source, target, amount, crit | update HP, log entry |
| `combat.defeat` | target, sourceUrl, loot | award loot, Bestiary entry |
| `combat.damageHero` | monster, damage, defeated | `damageHero` reduces HP, logs the hit, restores HP on defeat |
| `combat.loot` | monster, xp, gold, shards | `awardLoot` adds XP, gold, and Code Shards, logs the defeat and any level up |
| `combat.damageActiveMonster` | damage | `damageActiveMonster` updates boss HP and advances the issue queue on defeat |
| `combat.levelUp` | level | HUD update, SFX |
| `room.enter` | roomId, biome | minimap update |
| `room.clear` | roomId | unlock doors, save checkpoint |
| `boss.phase` | phase | boss bar update |
| `run.end` | result, metrics | persist run (v0.6) |

The engine never writes to the store directly; it emits events through the bridge.

---

## 11. Testing Strategy

- Pure functions: damage, armor, scaling, loot rolls, cooldowns.
- Headless simulation: spawn a seed, run a scripted input sequence, assert the outcome.
- Scene smoke tests: boot and dungeon scenes mount without errors.
- Golden runs: fixed sandbox seed and inputs produce the same result.
- Performance: 30 mobs in v0.2, 50+ entities in v1.0.

---

## 12. Performance Budget

| Metric | Budget |
|--------|--------|
| Frame time | < 16.6 ms |
| Active entities | 30 (v0.2), 50+ (v1.0) |
| Particles | 300 on screen |
| Floating numbers | 50 on screen |
| Draw calls | Culled to the camera view |
| GC pauses | No allocations in the hot loop; use object pools |

Measured in headless Chromium with software WebGL: **60 FPS with 30 stress mobs** after merging wall
runs into single static bodies and drawing the floor as one rectangle. Use `?stress=30` to reproduce.

---

## 13. References

- `docs/adr/v0.2.0/07-engine-kaplay.md`
- `docs/architecture/09-procedural-dungeons.md`
- `docs/roadmap/v0.2.0/README.md`
- `docs/roadmap/v0.4.0/README.md`
