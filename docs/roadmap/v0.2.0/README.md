# Roadmap — Version 0.2.0

**Version**: 0.2.0
**Theme**: Interactive Core and Procedural Dungeon Rooms
**Status**: In Review
**Epic issue**: [#14](https://github.com/YonaZakkart/merge-and-monsters/issues/14)
**Depends on**: 0.1.0
**Integration branch**: `dev`
**Last updated**: 2026-12-01

---

## 1. Objective

Remove the static-viewer feeling and build the fundamental play loop: the player moves through
rooms generated from the repository, fights commit mobs in real time, and reaches an issue boss.

This is the first version where the game is actually played with a keyboard instead of simulated
with buttons.

---

## 2. Why This Version

The v0.1.0 canvas only renders a fixed arena and reacts to store events. It has no input, no
collisions, no camera, and no room structure. Everything from v0.3 onward depends on a real engine
loop, so this version establishes:

- The engine boundary (`game-engine/`) and its contract with the store.
- The procedural dungeon contract (`DungeonSeed`, `RoomSeed`).
- The combat contract (`EnemyBlueprint`, damage events, boss phases).

Without this foundation, PRs, skills, and webhooks would only add more panels to a viewer.

---

## 3. Scope

### In scope

- Kaplay as the rendering and simulation runtime.
- 8-direction movement, environment collisions, and a smooth camera.
- Procedural room graph from the repository tree.
- Fog of war and minimap.
- Commit trash mobs with scaling and loot.
- One issue boss with two telegraphed patterns and phases.
- Player attack arc, dash with i-frames, hit-stop, and critical-hit screen shake.
- HUD: health, Code Shards, minimap, boss HP bar.
- Sandbox mode rebuilt on top of the new engine.

### Out of scope

- Pull requests, OAuth, server, database, persistence.
- Git skills, inventory, forge, co-author allies.
- Bestiary, chiptune soundtrack, webhooks.
- Gamepad and touch controls (v1.0).

---

## 4. Workstreams

| # | Workstream | Outcome | Primary labels |
|---|------------|---------|----------------|
| W1 | Engine migration | Kaplay owns the loop; React HUD stays decoupled | `area:engine` |
| W2 | Dungeon generation | Rooms, corridors, biomes, boss chamber, fog of war | `area:engine`, `area:telemetry` |
| W3 | Player and combat | Movement, collisions, attack, dash, hit-stop, shake | `area:engine` |
| W4 | Enemies | Commit mobs, issue boss, telegraphed patterns | `area:engine`, `area:telemetry` |
| W5 | HUD | Health, shards, minimap, boss bar | `area:ui` |
| W6 | Verification | Unit tests, headless simulation, performance budget | `area:engine` |

---

## 5. Task Breakdown

Task numbers are global and continue after T13.

| ID | Task | Area | Depends on | Acceptance |
|----|------|------|------------|------------|
| T14 | Kaplay integration spike and engine migration | `engine` | — | Kaplay scene mounts in the existing canvas slot; store reads work; React does not re-render per frame |
| T15 | Dungeon seed contract and room generator | `engine`, `telemetry` | T14 | Same repo ref produces the same seed; sandbox tree generates 3–8 rooms |
| T16 | Movement, collisions, and camera | `engine` | T14, T15 | 8-direction movement, wall collisions, camera follows without jitter |
| T17 | Combat core | `engine` | T16 | Attack arc, dash i-frames, hit-stop, crit shake, damage events |
| T18 | Commit mobs and loot | `engine`, `telemetry` | T17 | Mobs spawn in groups, scale with diff size, drop XP, gold, and Code Shards |
| T19 | Issue boss and patterns | `engine`, `telemetry` | T17 | Boss with two telegraphed patterns, phases, and a defeat path |
| T20 | HUD and minimap | `ui` | T15, T18 | Health, shards, minimap, boss bar update without frame drops |
| T21 | Sandbox and adapter integration | `telemetry`, `engine` | T15–T19 | Sandbox tree and mock events drive a full run end to end |
| T22 | Performance and regression suite | `engine` | T14–T21 | 60 FPS with 30 mobs; tests for generation, combat, and boss phases |

---

### 5.1 Progress

| Task | Status | Notes |
|------|--------|-------|
| T14 | Completed | Kaplay is the default engine and mounts in the existing canvas; it reads the store without per-frame React renders. The v0.1 arena remains behind `?engine=legacy`. |
| T15 | Completed | Deterministic `DungeonSeed`, repository tree fetch and ETag cache, sandbox tree, room graph, and room layout generator with tests. |
| T16 | Completed | 8-direction movement, wall collisions, clamped camera, and room transitions through the generated door graph. Each connection gets a wall door; entering it loads the connected room and spawns the player at the matching door. |
| T17 | Completed | Attack arc with a 0.35 s cooldown, 15% crits, 50 ms hit-stop, 300 ms dash i-frames with a translucent flash, floating damage text, and screen shake. Damage and loot flow to the store through `damageHero` and `awardLoot`. |
| T18 | Completed | Commit mobs spawn in groups of at least two per room, scale with diff size, chase, melee for 3–25 damage, and drop XP, gold, and Code Shards. |
| T19 | Completed | Issue bosses alternate a telegraphed charge lane and acid pools, switch to phase 2 at 50% HP with faster attacks and wider patterns, become briefly immune during the transition, and drop a treasure chest on defeat. |
| T20 | Completed | HUD health, Code Shards, and the boss bar are wired. The minimap renders the room graph as a compact snake with visited, current, and boss states, updating only on room entry. |
| T21 | Completed | Sandbox controls drive the live dungeon: commit and PR actions damage the active boss and show floating events; issue close advances to the next issue boss. Boss HP uses the store `activeMonster` as the source of truth. |
| T22 | Completed | 60 FPS with 30 stress mobs after merging wall runs and reducing floor objects. Kaplay is split into its own chunk (189.6 kB, 69.6 kB gzip); the full suite has 164 tests. |

The interactive dungeon is the default experience from this increment. The v0.1 arena is still
available for comparison:

```text
http://localhost:5173/?engine=legacy
```

## 6. Data Contracts

Defined in `docs/architecture/09-procedural-dungeons.md` and
`docs/architecture/10-combat-and-entities.md`.

```ts
interface DungeonSeed {
  id: string;
  repo: string;
  ref: string;
  seed: string;
  rooms: RoomSeed[];
  boss: BossSeed;
}

interface RoomSeed {
  id: string;
  biome: Biome;
  sourcePath: string;
  difficulty: number;
  connections: string[];
  mobs: EnemyBlueprint[];
  hazards: HazardSeed[];
}
```

The adapter produces these contracts. The engine consumes them. Neither imports the other's
internals.

---

## 7. Architecture Impact

- `src/engine/GameLoop.ts` and `src/engine/Renderer.ts` are replaced by Kaplay scenes under
  `src/game-engine/`.
- `src/services/telemetryMapper.ts` gains a dungeon adapter that maps repository data to seeds.
- `src/components/` remains the React HUD; it reads the Zustand store as before.
- The store gains run-scoped state: current room, defeated rooms, shards, boss phase.
- `docs/architecture/03-game-engine.md` is superseded by the target docs for the v0.2 behavior.

ADR: `docs/adr/v0.2.0/07-engine-kaplay.md`.

---

## 8. Exit Criteria

1. A sandbox run generates at least 3 connected rooms from the mock repository tree.
2. The player moves, collides, dashes, attacks, and defeats commit mobs.
3. The issue boss completes a full fight with two telegraphed patterns.
4. 60 FPS with 30 active mobs on a mid-range laptop.
5. `pnpm build`, `pnpm typecheck`, `pnpm biome check .`, and `pnpm test` pass.
6. Generation and combat rules are covered by unit tests.
7. Documentation and the release notes describe the new loop.
8. `dev` merges into `main` and `v0.2.0` is tagged.

---

## 9. Risks and Mitigations

| Risk | Impact | Mitigation |
|------|--------|------------|
| Kaplay does not integrate cleanly with the React canvas slot | Blocks W1 | Time-boxed spike (T14) with a fallback to a custom ECS; ADR 07 records the outcome |
| Procedural rooms feel repetitive | Weak milestone | Template pool per biome, seeded variation, and a minimum of three layouts per biome |
| Commit mob count overwhelms performance | Frame drops | Entity caps, object pooling, culling, and a 30-mob benchmark |
| Keyboard-only play breaks mobile | Regression | Keep the responsive HUD and show a desktop-recommended notice until touch controls land in v1.0 |
| Repo trees are huge or truncated | Generation fails | Cap the tree, prefer top-level folders, fall back to sandbox biomes |

---

## 10. Issue Plan

- Epic: [#14](https://github.com/YonaZakkart/merge-and-monsters/issues/14)
- Labels: `epic`, `version:v0.2`, `area:engine`, `area:ui`, `area:telemetry`, `type:feature`,
  `priority:p0`
- Task issues are created when the version starts, each linked to the epic.

---

## 11. References

- `docs/roadmap/README.md` — global roadmap and release process
- `docs/architecture/08-target-platform.md` — module boundaries
- `docs/architecture/09-procedural-dungeons.md` — generation algorithm
- `docs/architecture/10-combat-and-entities.md` — combat and enemy mapping
- `docs/adr/v0.2.0/07-engine-kaplay.md`
- `docs/adr/v0.2.0/08-procedural-dungeons.md`
