# Roadmap — Version 0.5.0

**Version**: 0.5.0
**Theme**: Repository Graph and Technical Debt Biomes
**Status**: Released
**Epic issue**: [#58](https://github.com/YonaZakkart/merge-and-monsters/issues/58)
**Depends on**: 0.4.0
**Integration branch**: `dev`
**Last updated**: 2026-12-04

---

## 1. Objective

Replace the linear room spine with a graph derived from branches and pull requests, and turn
repository health signals into environmental biomes.

---

## 2. Scope

- Branches become rooms/zones; the default branch is the hub.
- Commits on a branch become that room's mobs.
- Open PRs gate transitions; merged PRs open doors permanently and grant rewards.
- Issues attached to a branch become room bosses.
- Technical-debt biomes: god objects, nested conditionals, vulnerable dependencies, broken tests,
  missing documentation.
- Minimap renders the branch graph.
- Balance and regression tests for the graph.

---

## 3. Task Breakdown

| ID | Task | Area | Depends on | Acceptance |
|----|------|------|------------|------------|
| T46 | Branch graph contract and generator | `telemetry`, `engine` | — | Branches and PR edges produce a connected room graph |
| T47 | Branch rooms and commit mobs | `engine`, `telemetry` | T46 | Each branch room spawns its own commits; hub is the default branch |
| T48 | PR gates and permanent doors | `engine`, `telemetry` | T46 | Open PR elites gate edges; merged PRs open them and grant loot |
| T49 | Technical-debt biomes | `engine`, `telemetry` | T46 | File-size, dependency, test, and docs heuristics select biome effects |
| T50 | Graph minimap and regression | `ui`, `engine` | T46–T49 | Minimap shows branches/edges; tests cover graph generation and gates |

---

### 3.1 Progress

| Task | Status | Notes |
|------|--------|-------|
| T46 | Completed | Branch/PR graph contract and generator |
| T47 | Completed | Branch rooms and commit mobs |
| T48 | Completed | PR gates, permanent merged doors, loot |
| T49 | Completed | Four technical-debt biomes |
| T50 | Completed | Graph minimap edges and regression tests |

## 4. Exit Criteria

1. The dungeon graph reflects branches and PRs, not a linear list.
2. Open PRs block transitions; merged PRs open them permanently.
3. At least four technical-debt biomes alter movement, visibility, damage, or regeneration.
4. Minimap renders the graph and current branch.
5. `pnpm -r typecheck`, `pnpm test`, and `pnpm build` pass.
6. `dev` merges into `main` and `v0.5.0` is tagged.

---

## 5. References

- `docs/roadmap/README.md`
- `docs/architecture/09-procedural-dungeons.md`
- `docs/architecture/10-combat-and-entities.md`
- `private/mejoras_jugabilidad.md` (local design notes)
