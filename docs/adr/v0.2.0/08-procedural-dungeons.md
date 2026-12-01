# 08 — Procedural Dungeons from the Repository Tree

**Date**: 2026-12-01
**Status**: Accepted
**Version**: 0.2.0
**Area**: engine, telemetry

---

## Context

v0.1.0 renders a single arena. v0.2.0 needs a dungeon with multiple rooms, biomes, corridors, a boss
chamber, and fog of war. The dungeon must feel connected to the repository the player selected, and
it must be reproducible for tests, replays, and screenshots.

---

## Decision

Generate the dungeon deterministically from the repository tree and activity:

- Seed: `sha256(`${repo.fullName}@${ref}`).slice(0, 16)`.
- Top-level folders become rooms with a biome derived from their name and role.
- A linear spine connects hub, rooms, and boss chamber; optional branches hold loot or elites.
- A maximum of 8 rooms, with synthetic rooms filling sparse repositories.
- A deterministic PRNG drives template selection, mob packs, and hazards.
- Sandbox uses a fixed seed so tests and screenshots are stable.

The contract is `DungeonSeed` and `RoomSeed`, defined in
`docs/architecture/09-procedural-dungeons.md`.

---

## Rationale

- The repository structure is meaningful to the player and produces recognizable rooms.
- Determinism makes tests, replays, and bug reports possible.
- Capping rooms and truncating the tree keeps generation fast for large repositories.
- A template-based approach is easier to balance and validate than fully random geometry.

---

## Alternatives Considered

- **Fully random layouts.** Simple, but disconnected from the repository and hard to balance.
- **One fixed arena per repository.** Predictable but does not deliver the dungeon-crawler fantasy.
- **Hand-authored levels.** High quality but does not scale across arbitrary repositories.
- **Graph generation from the dependency tree.** Interesting, but the data is not available for all
  repositories and adds a parsing dependency. Deferred.

---

## Consequences

- The adapter must fetch the repository tree once per run.
- Generation needs golden tests and property tests.
- Very large repositories are truncated; the generator must never fail on a partial tree.
- A new commit changes the seed, so the dungeon changes between runs on an active branch.
- The sandbox fixture becomes part of the test surface.

---

## References

- `docs/architecture/09-procedural-dungeons.md`
- `docs/architecture/02-telemetry-mapping.md`
- `docs/roadmap/v0.2.0/README.md`
