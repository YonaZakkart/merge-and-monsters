# Roadmap — Version 0.4.0

**Version**: 0.4.0
**Theme**: RPG Progression, Git Skills, and Inventory
**Status**: Planned
**Epic issue**: [#16](https://github.com/YonaZakkart/merge-and-monsters/issues/16)
**Depends on**: 0.3.0
**Integration branch**: `dev`
**Last updated**: 2026-12-01

---

## 1. Objective

Turn the run into a build. The player spends Code Shards on a stat tree, unlocks three Git-themed
active skills, upgrades equipment at a between-room forge, and fights alongside co-author allies.

---

## 2. Why This Version

v0.2 and v0.3 deliver the loop and the content. v0.4 adds the decisions that make repeated runs
different: which stats to raise, which skills to bring, and how to use the forge before a boss.

The three skills are the identity of the game. They are Git concepts with a physical effect:

- **Git Revert** rewinds space and time.
- **Force Push** is crowd control through geometry.
- **Cherry-Pick** is precision and buff stealing.

---

## 3. Scope

### In scope

- Stat tree: damage, attack speed, defense, energy.
- Code Shard economy from commit mobs and room clears.
- Energy resource and cooldown framework.
- Three active skills with HUD feedback.
- Forge between rooms.
- Equipment and inventory screen.
- Co-author allies from `Co-authored-by` trailers.
- Balance pass for the new systems.

### Out of scope

- Multi-repo persistence, bestiary, chiptune soundtrack.
- Webhooks and live events.
- Campaign mode and profile badge.

---

## 4. Workstreams

| # | Workstream | Outcome | Primary labels |
|---|------------|---------|----------------|
| W1 | Progression | Stat tree and shard economy | `area:engine`, `area:ui` |
| W2 | Skills | Energy, cooldowns, three Git skills | `area:engine`, `area:ui` |
| W3 | Forge | Between-room upgrades and inventory | `area:ui`, `area:engine` |
| W4 | Allies | Co-author detection and NPC companions | `area:engine`, `area:telemetry` |
| W5 | Balance | Numbers, costs, and difficulty curve | `area:engine` |

---

## 5. Task Breakdown

| ID | Task | Area | Depends on | Acceptance |
|----|------|------|------------|------------|
| T33 | Stat tree and shard economy | `engine`, `ui` | — | Four stats upgrade with shards; values affect combat |
| T34 | Energy and cooldown framework | `engine` | T33 | Skills spend energy, respect cooldowns, and report state to the HUD |
| T35 | Git Revert | `engine` | T34 | Rewinds position and heals recent damage with a visible trail |
| T36 | Force Push | `engine` | T34 | Cone knockback, wall impact bonus, and cooldown |
| T37 | Cherry-Pick | `engine` | T34 | Precision strike that steals a temporary buff |
| T38 | Forge and inventory | `ui`, `engine` | T33 | Upgrades persist for the run; inventory shows equipment and stats |
| T39 | Co-author allies | `engine`, `telemetry` | T34 | `Co-authored-by` summons an ally that fights and despawns |
| T40 | Balance and skill tests | `engine` | T35–T39 | Documented balance pass; tests for skills, allies, and upgrades |

---

## 6. Skill Specification

| Skill | Energy | Cooldown | Effect |
|-------|--------|----------|--------|
| Git Revert | Medium | 12 s | Return to the position from 2 seconds ago and heal 30% of damage taken in that window |
| Force Push | High | 10 s | Cone shockwave; enemies pushed into walls take bonus damage and are stunned |
| Cherry-Pick | Low | 8 s | Precision strike on one target; steals one active buff for 6 seconds |

Cooldowns pause during the forge and resume on room entry. Energy regenerates slowly and refills
partially on room clear.

---

## 7. Co-Author Allies

- The adapter reads `Co-authored-by` trailers from commit messages.
- Each unique co-author maps to an NPC ally with a role derived from the commit size.
- Allies spawn at the start of a boss fight, attack automatically, and despawn on victory or defeat.
- Duplicate co-authors in the same run are merged into one ally.

---

## 8. Architecture Impact

- The store gains `runStats`, `energy`, `skills`, `inventory`, and `allies`.
- Combat formulas move to pure functions so the forge and skills can be tested without Kaplay.
- The HUD gains a skill bar and an inventory overlay.
- The adapter gains a co-author parser and ally blueprint output.

---

## 9. Exit Criteria

1. All three skills work with energy, cooldowns, and HUD feedback.
2. Forge upgrades persist for the run and change combat numbers.
3. Co-author allies spawn, fight, and despawn correctly.
4. The balance pass is documented and the numbers are covered by tests.
5. `pnpm build`, `pnpm typecheck`, `pnpm biome check .`, and `pnpm test` pass.
6. `dev` merges into `main` and `v0.4.0` is tagged.

---

## 10. Risks and Mitigations

| Risk | Impact | Mitigation |
|------|--------|------------|
| Skills trivialize combat | Weak bosses | Balance pass with damage budgets per room and boss phase |
| Energy system feels restrictive | Frustration | Generous regeneration, partial refill on room clear, forge upgrades |
| Co-author data is noisy | Bad allies | Deduplicate by email, cap ally count, ignore bots |
| Inventory UI grows unbounded | Scope creep | Fixed slots and a small item set for this version |

---

## 11. Issue Plan

- Epic: [#16](https://github.com/YonaZakkart/merge-and-monsters/issues/16)
- Labels: `epic`, `version:v0.4`, `area:engine`, `area:ui`, `area:telemetry`, `type:feature`,
  `priority:p1`
- Task issues are created when the version starts.

---

## 12. References

- `docs/roadmap/README.md`
- `docs/architecture/10-combat-and-entities.md`
- `docs/architecture/11-backend-auth-persistence.md`
