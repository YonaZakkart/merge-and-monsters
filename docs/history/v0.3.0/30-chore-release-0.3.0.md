# 30 — chore/release-0.3.0

**Branch**: `chore/release-0.3.0`
**Status**: Merged
**PR**: #52
**Owner**: Y
**Version**: 0.3.0
**Date**: 2026-12-04

---

## Objective

Close version 0.3.0: confirm the workspace versions, update the public README and docs, run the final
regression, merge to `dev`, publish `main`, tag `v0.3.0`, and create the GitHub Release.

---

## What Was Done

- Confirmed root, client, server, and shared packages at `0.3.0`.
- Updated the README to the stable 0.3.0 release.
- Marked the v0.3.0 roadmap `Released`; the global roadmap now points at 0.4.0.
- Updated `docs/INDEX.md` and registered the release history.
- Ran the final regression and production build.

---

## Verification

- [x] `pnpm -r typecheck`
- [x] `pnpm test` (168 client + 2 server tests)
- [x] `pnpm build` (client and server)
- [x] `package.json` version is `0.3.0`

---

## References

- Roadmap: `docs/roadmap/v0.3.0/README.md`
- Epic: [#15](https://github.com/YonaZakkart/merge-and-monsters/issues/15)
- Previous branch: `docs/history/v0.3.0/29-docs-deployment.md`
