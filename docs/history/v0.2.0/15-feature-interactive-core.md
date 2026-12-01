# 15 — feature/0.2.0-interactive-core

**Branch**: `feature/0.2.0-interactive-core`
**Status**: PR Open
**PR**: https://github.com/YonaZakkart/merge-and-monsters/pull/23
**Owner**: Y
**Version**: 0.2.0
**Date**: 2026-12-01

---

## Objective

Start the v0.2.0 interactive core: adopt Kaplay, add the deterministic dungeon contract and
generator, fetch the repository tree, and prove the new engine in a browser preview.

---

## What Was Done

- Added `kaplay@3001.0.19` as the engine runtime.
- Added `src/shared/contracts.ts` with `DungeonSeed`, `RoomSeed`, `EnemyBlueprint`, `BossSeed`, and
  the `Biome` union.
- Added the deterministic seed builder in `src/github-adapter/dungeon.ts`: FNV-1a seed, mulberry32
  PRNG, top-level folders as rooms, synthetic rooms for sparse repositories, mob packs scaled by
  diff size, boss from the highest-priority issue, and a connected room graph.
- Added repository tree fetching with ETag caching (`git/trees/HEAD?recursive=1`, capped at 2,000
  entries) and a sandbox tree fixture.
- Added `dungeonSeed` to the store, rebuilt on connect, sandbox launch, and sandbox rehydration.
- Added the deterministic tile layout generator in `src/game-engine/generation/rooms.ts`.
- Added the Kaplay preview in `src/game-engine/KaplayDungeon.ts`: room floors and walls, 8-direction
  movement, collisions, clamped camera, room switching with Q/E, commit mobs, boss room with HP bar,
  attack arc, dash, floating damage text, and screen shake.
- Added a narrow `bridge.ts` so the engine reads the store without importing React.
- Mounted the preview behind `?engine=kaplay`; the legacy arena remains the default while the
  migration finishes.

---

## Main Changes

- `package.json`: add `kaplay`.
- `src/shared/contracts.ts`, `src/shared/random.ts`: new.
- `src/github-adapter/dungeon.ts` and tests: new.
- `src/game-engine/generation/rooms.ts` and tests: new.
- `src/game-engine/KaplayDungeon.ts`, `src/game-engine/bridge.ts`: new.
- `src/services/githubClient.ts`: fetch and cache the repository tree; sandbox tree.
- `src/store/useGameStore.ts`: `dungeonSeed` state and rebuild paths.
- `src/App.tsx`: Kaplay preview behind `?engine=kaplay`.
- `src/types/index.ts`: `RepoData.tree`.

---

## Verification

- [x] `pnpm build` passed
- [x] `pnpm typecheck` passed with zero errors
- [x] `pnpm biome check .` passed (47 files)
- [x] `pnpm test` passed (134 tests, 15 files)
- [x] Playwright: `?engine=kaplay` + sandbox renders the dungeon, rooms switch with Q/E, and the
  boss room shows the issue boss and HP bar with no console errors
- [x] Determinism tests: same repo/ref produces the same seed and room graph
- [x] Sparse repositories receive synthetic rooms
- [x] Commit mobs scale with diff size and link to their source URL

---

## Known Gaps

- The Kaplay preview is opt-in; the default switch and legacy-loop retirement are pending.
- Combat rewards (XP, gold, Code Shards) are not wired from the engine to the store yet.
- Boss telegraphs, phases, hit-stop, and dash i-frames are pending.
- Door transitions from the room graph, HUD minimap, and Code Shard counter are pending.
- The engine bundle grows the client chunk by about 200 kB; a performance review is part of T22.

---

## Gotchas

- `docs/gotchas/v0.2.0/998-trap-kaplay-canvas-context.md`
- `docs/gotchas/v0.2.0/999-trap-kaplay-styled-text-brackets.md`

---

## References

- Task: `docs/roadmap/v0.2.0/README.md` (T14, T15, T16)
- Epic: [#14](https://github.com/YonaZakkart/merge-and-monsters/issues/14)
- ADRs: `docs/adr/v0.2.0/07-engine-kaplay.md`, `08-procedural-dungeons.md`
