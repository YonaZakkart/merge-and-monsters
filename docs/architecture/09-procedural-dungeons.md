# Procedural Dungeons from Repository Data

**Last updated**: 2026-12-01
**Status**: Target — implemented in v0.2.0
**Related**: ADR 08, `docs/architecture/08-target-platform.md`

---

## 1. Purpose

The repository is the level. This document defines how repository structure and activity become a
deterministic dungeon seed, how rooms are laid out, and how the seed is consumed by the engine.

---

## 2. Inputs

| Input | Source | Used for |
|-------|--------|----------|
| Repository tree | GitHub Trees API (`recursive=1`) | Rooms, biomes, corridors |
| Primary language | Repository metadata | Room theme and loot bias |
| Recent commits | Commits API | Mob density and size |
| Open issues | Issues API | Boss blueprint and difficulty |
| Pull requests | Pulls API (v0.3) | Elites, loot, hazards |
| Default branch SHA | Repository metadata | Deterministic seed |
| Sandbox dataset | Local fixture | Offline play and tests |

The tree is fetched once per `ref` and cached with an ETag. A truncated tree is acceptable: the
generator only needs top-level and second-level entries.

---

## 3. Contracts

```ts
type Biome = 'source' | 'tests' | 'docs' | 'ci' | 'api' | 'assets' | 'archive' | 'unknown';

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
  isBossRoom: boolean;
}

interface BossSeed {
  issueNumber: number;
  archetype: BossArchetype;
  labels: string[];
  ageDays: number;
  hp: number;
  phases: BossPhaseSeed[];
}
```

The seed builder lives in `src/github-adapter/dungeon.ts`; the tile layout generator lives in
`src/game-engine/generation/rooms.ts`.

The full entity contracts live in `docs/architecture/10-combat-and-entities.md`.

---

## 4. Seed Derivation

```text
seed = sha256(`${repo.fullName}@${ref}`).slice(0, 16)
```

- The same repository at the same ref always produces the same dungeon.
- A new commit on the default branch produces a new seed and therefore a new layout.
- Sandbox uses a fixed seed (`sandbox@main`) so tests and screenshots are stable.
- The seed is stored with the run so a completed run can be replayed.

A small deterministic PRNG (mulberry32 or xoshiro128) consumes the seed. No `Math.random()` is allowed
in generation.

---

## 5. Biomes from Folders

| Path pattern | Biome | Theme | Gameplay bias |
|--------------|-------|-------|---------------|
| `src/`, `lib/`, `app/`, `packages/` | `source` | Stone halls and forges | Balanced mobs, weapon loot |
| `test/`, `tests/`, `__tests__/`, `spec/` | `tests` | Gauntlet | Fast mobs, shield loot |
| `docs/`, `*.md` | `docs` | Library and archive | Low threat, shard caches |
| `.github/`, `ci/`, `scripts/` | `ci` | Control room | Traps and timed doors |
| `api/`, `server/`, `backend/` | `api` | Vault | Armored mobs, energy loot |
| `public/`, `assets/`, `static/` | `assets` | Gallery | Pickups and secret rooms |
| Anything else | `unknown` | Neutral cave | Baseline mobs |
| Boss chamber | `boss` | Corrupted core | Issue boss, no trash mobs |

Rules:

- Only top-level folders are considered, sorted by name for determinism.
- A maximum of 8 rooms is generated (including the boss room).
- If the repository has fewer than 3 top-level folders, synthetic rooms fill the gap using the
  `unknown` biome.
- Files at the root are not rooms; they contribute to the hub room's decorations and difficulty.

---

## 6. Room Graph

The generator builds a linear spine with optional branches:

```text
[hub] -- [room A] -- [room B] -- [boss]
            |
         [room C]
```

- The hub is the entry room and contains the forge from v0.4.
- Rooms are connected by corridors with doors that close during combat.
- The boss room is always the deepest node.
- Branch rooms are optional and contain loot or an elite.
- Each connection is bidirectional.

Layout generation:

1. Choose a room template from the biome pool using the PRNG.
2. Stamp the template onto a tile grid (16x16 tiles).
3. Place obstacles, hazards, and spawn points.
4. Connect rooms with 2-tile-wide corridors.
5. Validate reachability with a flood fill; retry with the next template on failure.
6. Apply fog of war to unexplored tiles.

---

### Door Sides

- A room with one connection points its door toward the target: east for a later room, west for an
  earlier one.
- A room with several connections assigns west, east, north, and south in connection order.
- Entering a door loads the target room and spawns the player just inside the target's matching door.
- Door tiles replace the border wall, so the player can walk through the gap.
- The layout clears a 3-tile opening inside each door so pillars cannot block it.

The mapping lives in `src/game-engine/generation/doors.ts`.

---

## 7. Difficulty

```text
roomDifficulty = clamp(1 + log2(1 + repoActivityScore) + biomeWeight, 1, 10)
```

- `repoActivityScore` combines recent commits, open issues, and repository size.
- `biomeWeight` adds danger for `tests`, `ci`, and `api`.
- Mob HP and count scale with `roomDifficulty`.
- The boss difficulty adds `min(ageDays, 60) / 10`.

The difficulty is visible in the minimap tooltip so the player can choose branches.

---

## 8. Mob Seeding

- Commits are grouped into packs of 2–5.
- Each commit's `additions + deletions` sets the mob size and HP:
  `hp = baseHp * (1 + log2(1 + changes))`, clamped to a per-room budget.
- Commit messages with `Co-authored-by` produce ally blueprints (v0.4).
- If there are not enough commits, the room uses generic `unknown` mobs.
- The total mob budget per room is capped so 30 mobs is the performance target.

---

## 9. Hazards

| Source | Hazard |
|--------|--------|
| Dirty PR (v0.3) | Spike traps |
| Failed CI (v0.8) | Timed ambush |
| Old issue | Acid pools in the boss room |
| Large diff | Crumbling floor tiles |

Hazards are placed on walkable tiles that are not on the critical path to the exit.

---

## 10. Fog of War and Minimap

- Fog covers every tile outside the current room's line of sight.
- Entering a room reveals its outline and connections.
- The minimap shows visited rooms, the current room, the boss room, and unvisited branches.
- Defeated rooms are marked with a skull.
- The minimap never reveals the boss archetype until the door opens.

---

## 11. Failure Modes

| Failure | Behavior |
|---------|----------|
| Rate limit or offline | Fall back to the sandbox tree and show a banner |
| Empty repository | Generate the hub plus two synthetic rooms and a training boss |
| Truncated tree | Use the entries received; never block generation |
| Invalid template | Skip the template and retry with the next one; after three failures, use the hub template |
| Unreachable layout | Reject the layout and retry up to five times |

Generation must always return a playable dungeon. There is no error screen for a bad seed.

---

## 12. Performance Budget

| Operation | Budget |
|-----------|--------|
| Seed derivation | < 5 ms |
| Room graph | < 20 ms |
| Tile stamping for 8 rooms | < 50 ms |
| Full generation on room entry | < 100 ms |
| Memory for a generated dungeon | < 5 MB |

Generation runs off the render thread when possible and never blocks the first frame for more than
one frame.

---

## 13. Testing

- Golden seeds: fixture repos produce snapshot room graphs.
- Property tests: every generated room is reachable, the boss room exists, and the mob budget is
  respected.
- Determinism tests: same input produces the same output across runs.
- Sandbox tests: the fixed seed produces a known layout.
- Performance tests: generation stays under budget for a 10k-entry tree.

---

## 14. References

- `docs/adr/v0.2.0/08-procedural-dungeons.md`
- `docs/architecture/10-combat-and-entities.md`
- `docs/architecture/02-telemetry-mapping.md`
- `docs/roadmap/v0.2.0/README.md`
