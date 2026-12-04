# 36 — chore/release-0.5.0

**Branch**: `chore/release-0.5.0`
**Status**: Merged
**PR**: #65
**Owner**: Y
**Version**: 0.5.0
**Date**: 2026-12-04

---

## Objective

Close version 0.5.0: bump all workspace packages, update the public README and docs, run the final
regression, merge to `dev`, publish `main`, tag `v0.5.0`, and create the GitHub Release.

---

## What Was Done

- Bumped root, client, server, and shared packages to `0.5.0`.
- Updated the README to the stable 0.5.0 release.
- Marked the v0.5.0 roadmap `Released`; the global roadmap now points at 0.6.0.
- Updated `docs/INDEX.md` and registered the release history.
- Ran the final regression and production build.

---

## Verification

- [x] `pnpm -r typecheck`
- [x] `pnpm test`
- [x] `pnpm build`
- [x] `package.json` version is `0.5.0`

---

## References

- Roadmap: `docs/roadmap/v0.5.0/README.md`
- Epic: [#58](https://github.com/YonaZakkart/merge-and-monsters/issues/58)
- Previous branch: `docs/history/v0.5.0/35-feature-repo-graph.md`
