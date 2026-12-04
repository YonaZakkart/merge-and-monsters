# Roadmap — Version 0.4.0

**Version**: 0.4.0
**Theme**: RPG Progression, Account UX, and Developer Passives
**Status**: Released
**Epic issue**: [#16](https://github.com/YonaZakkart/merge-and-monsters/issues/16)
**Depends on**: 0.3.0
**Integration branch**: `dev`
**Last updated**: 2026-12-04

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
- GitHub identity: username and avatar as the hero.
- Repository picker for the authenticated user and explore-by-URL.
- Hero level derived from repository health.
- Developer passives from GitHub activity.
- UI polish and responsive layout pass.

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
| W0 | Account UX | GitHub identity, repository picker, explore by URL | `area:ui`, `area:auth` |
| W6 | Passives | Developer passives from GitHub stats | `area:telemetry`, `area:engine` |
| W7 | Repo health | Hero level and stats from repository health | `area:telemetry`, `area:engine` |
| W8 | UI polish | Responsive layout, account header, visual consistency | `area:ui` |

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
| T41 | GitHub identity and repository picker | `ui`, `auth` | T26 | Username/avatar as hero; dropdown of the user's public repositories |
| T42 | Explore arbitrary repository | `ui`, `auth` | T41 | Any `owner/repo` or URL still connects |
| T43 | Hero level from repository health | `telemetry`, `engine` | — | Level derived from activity, issue health, README/CI/tests, and open PRs |
| T44 | Developer passives | `telemetry`, `engine` | T43 | Commits, merged PRs, reviews, and closed issues modify XP, gold, defense, and max HP |
| T45 | UI polish and responsive pass | `ui` | T41–T44 | Account header, modal layout, 360 px mobile, visual consistency |

---

### 5.1 Progress

| Task | Status | Notes |
|------|--------|-------|
| T41 | Completed | GitHub login/avatar as hero; repository dropdown |
| T42 | Completed | Explore any `owner/repo` or URL |
| T43 | Completed | Hero level derived from repository health |
| T44 | Completed | XP, gold, defense, and max HP passives |
| T33 | Completed | Forge stats paid with Code Shards |
| T34 | Completed | Energy and skill cooldowns |
| T35–T37 | Completed | Git Revert, Force Push, Cherry-Pick |
| T38 | Completed | Forge/stat panel; item slots deferred |
| T39 | Completed | Co-authored commits spawn boss allies |
| T40 | Completed | Typecheck, tests, build |
| T45 | Completed | Account header, forge/skill panels, responsive layout |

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
6. GitHub username/avatar, repository picker, and explore-by-URL work.
7. Hero level and developer passives derive from real GitHub data.
8. `dev` merges into `main` and `v0.4.0` is tagged.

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
