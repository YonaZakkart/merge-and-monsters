# 18 — feature/0.2.0-doors

**Branch**: `feature/0.2.0-doors`
**Status**: PR Open
**PR**: https://github.com/YonaZakkart/merge-and-monsters/pull/29
**Owner**: Y
**Version**: 0.2.0
**Date**: 2026-12-01

---

## Objective

Complete T16 by turning the generated room graph into real door transitions. Rooms are now connected
by wall doors instead of debug keys.

---

## What Was Done

- Added `doorLinksFor` and `entrySideFor`: a room with one connection points its door toward the
  target; rooms with several connections assign west, east, north, and south in order.
- The room layout places one `D` door tile per connection on the border and clears a three-tile
  opening inside it so pillars cannot block the path.
- Added `doorSpawn` to place the player just inside the entry door.
- The Kaplay scene renders doors as gold tiles and transitions when the player walks into one,
  spawning at the matching door of the connected room.
- Removed the Q/E debug room switching and updated the control hint.
- Added tests for door sides, entry sides, door placement, and door spawns.

---

## Main Changes

- `src/game-engine/generation/doors.ts` and tests: new.
- `src/game-engine/generation/rooms.ts`: doors in `RoomLayout`, `doorSpawn`.
- `src/game-engine/KaplayDungeon.ts`: door rendering, transitions, entry spawn, hint.
- `README.md`: door control.
- `docs/roadmap/v0.2.0/README.md`: T16 completed.
- `docs/architecture/09-procedural-dungeons.md`: door side rules.

---

## Verification

- [x] `pnpm build` passed
- [x] `pnpm typecheck` passed
- [x] `pnpm biome check .` passed
- [x] `pnpm test` passed (141 tests)
- [x] Playwright dev server: room 1 to room 2 through the east door, no console errors
- [x] Doors render on the correct walls and the player spawns inside the entry door

---

## Gotchas

None.

---

## References

- Task: `docs/roadmap/v0.2.0/README.md` (T16)
- Epic: [#14](https://github.com/YonaZakkart/merge-and-monsters/issues/14)
- Previous branch: `docs/history/v0.2.0/17-fix-kaplay-singleton.md`
