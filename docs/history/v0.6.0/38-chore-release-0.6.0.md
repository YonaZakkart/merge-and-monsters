# 38 — chore/release-0.6.0

**Branch**: `chore/release-0.6.0`
**Status**: Merged
**PR**: #69
**Owner**: Y
**Version**: 0.6.0
**Date**: 2026-12-04

---

## Objective

Close version 0.6.0: bump all workspace packages, update the public README and docs, run the final
regression, merge to `dev`, publish `main`, tag `v0.6.0`, and create the GitHub Release.

---

## What Was Done

- Bumped root, client, server, and shared packages to `0.6.0`.
- Updated the README to the stable 0.6.0 release.
- Marked the v0.6.0 roadmap `Released`; the global roadmap now points at 0.8.0.
- Updated `docs/INDEX.md` and registered the release history.
- Ran the final regression and production build.

---

## Verification

- [x] `pnpm -r typecheck`
- [x] `pnpm test` (178 client + 3 server tests)
- [x] `pnpm build`
- [x] `package.json` version is `0.6.0`

---

## References

- Roadmap: `docs/roadmap/v0.6.0/README.md`
- Epic: [#17](https://github.com/YonaZakkart/merge-and-monsters/issues/17)
- Previous branch: `docs/history/v0.6.0/37-feature-persistence-bestiary.md`
