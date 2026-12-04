# 37 — feat/0.6.0-persistence-bestiary

**Branch**: `feat/0.6.0-persistence-bestiary`
**Status**: Merged
**PR**: #68
**Owner**: Y
**Version**: 0.6.0
**Date**: 2026-12-04

---

## Objective

T51–T57: multi-repository persistence, the Bestiary, and dynamic chiptune music.

---

## What Was Done

- Prisma models `HeroProfile` and `BestiaryEntry`, plus the initial migration.
- Server routes:
  - `GET /api/progress` and `PUT /api/progress`
  - `GET /api/bestiary`
- Client cloud sync:
  - loads progress after GitHub login
  - debounced save when hero or Bestiary changes
- Bestiary records commit mobs and issue bosses with real GitHub URLs.
- Bestiary panel lists enemies, defeat counts, and source links.
- Chiptune `MusicSynth` with exploration and boss loops, mute-aware.
- Engine records Bestiary defeats and switches music on boss rooms.

---

## Verification

- [x] `pnpm -r typecheck`
- [x] `pnpm test` (178 client + 3 server tests)
- [x] `pnpm build`

---

## Known Gaps

- Bestiary persistence requires a logged-in session and PostgreSQL.
- Music is a minimal generative loop; richer tracks can follow.
- Multi-repo profile is global, not yet a per-repo run history.

---

## References

- Epic: [#17](https://github.com/YonaZakkart/merge-and-monsters/issues/17)
- Roadmap: `docs/roadmap/v0.6.0/README.md`
- Previous branch: `docs/history/v0.5.0/36-chore-release-0.5.0.md`
