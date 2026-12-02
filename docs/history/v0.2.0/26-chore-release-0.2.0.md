# 26 — chore/release-0.2.0

**Branch**: `chore/release-0.2.0`
**Status**: Merged
**PR**: https://github.com/YonaZakkart/merge-and-monsters/pull/46
**Owner**: Y
**Version**: 0.2.0
**Date**: 2026-12-01

---

## Objective

Close version 0.2.0: bump the package, update the public README and docs, run the final regression,
merge to `dev`, publish `main`, tag `v0.2.0`, and create the GitHub Release.

---

## What Was Done

- Bumped `package.json` to `0.2.0`.
- Updated the README to the stable 0.2.0 release.
- Marked the v0.2.0 roadmap `Released`; the global roadmap now points at 0.3.0 as the next version.
- Updated `docs/INDEX.md` to stable 0.2.0 and registered the release history.
- Ran the final regression and verified the production build.

---

## Main Changes

- `package.json`: `0.2.0`.
- `README.md`: stable version.
- `docs/roadmap/v0.2.0/README.md`, `docs/roadmap/README.md`, `docs/INDEX.md`: release status.

---

## Verification

- [x] `pnpm build` passed
- [x] `pnpm typecheck` passed
- [x] `pnpm biome check .` passed
- [x] `pnpm test` passed (166 tests)
- [x] Playwright stress: 60 FPS with 30 mobs
- [x] `package.json` version is `0.2.0`

---

## Gotchas

None.

---

## References

- Task: `docs/roadmap/v0.2.0/README.md`
- Epic: [#14](https://github.com/YonaZakkart/merge-and-monsters/issues/14)
- Previous branch: `docs/history/v0.2.0/25-fix-leave-sandbox.md`
