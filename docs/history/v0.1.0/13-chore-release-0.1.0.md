# 13 — chore/release-0.1.0

**Branch**: `chore/release-0.1.0`
**Status**: PR Open
**PR**: https://github.com/YonaZakkart/merge-and-monsters/pull/13
**Owner**: Y (reassigned from C)
**Version**: 0.1.0
**Date**: 2026-12-01

---

## Objective

Close version 0.1.0. Confirm the version bump, update the public README with screenshots and the
full play guide, run the final regression, and leave the repository ready for the `v0.1.0` tag. No
new features.

---

## What Was Done

- Confirmed `package.json` is already at `0.1.0` and exposed to the build through Vite `define`.
- Rewrote the public README: screenshots of the connect dialog, sandbox gameplay, and mobile layout;
  corrected clone URL; pnpm 10 requirement; controls table; sandbox, progression, and combat guide;
  deploy instructions.
- Captured three screenshots with a headless browser in English at 1280x900 and 390x844.
- Ran the full verification suite and recorded the results.
- Updated `docs/INDEX.md`, the roadmap, task T13, and every `docs/history/v0.1.0/` record to the
  final `Merged` state.
- Created the `v0.1.0` tag after the release PR merged and pruned every branch except `main`.

---

## Main Changes

- `README.md`: public release documentation and screenshots.
- `docs/screenshots/01-connect.png`, `02-sandbox.png`, `03-mobile.png`: new.
- `docs/tasks/v0.1.0/13-release-0.1.0.md`: completed checklist and verification table.
- `docs/roadmap/v0.1.0/README.md`, `docs/INDEX.md`: version released, R12/R13 and T13 completed.
- `docs/history/v0.1.0/01`–`12`: statuses normalized to `Merged`.

---

## Verification

- [x] `pnpm build` passed
- [x] `pnpm typecheck` passed with zero errors
- [x] `pnpm biome check .` passed (39 files)
- [x] `pnpm test` passed (121 tests, 13 files)
- [x] README setup flow verified against `pnpm install` + `pnpm dev`
- [x] Screenshots captured from the production build served by `pnpm preview`
- [x] `package.json` version is `0.1.0`

---

## Gotchas

None.

---

## References

- Task: `docs/tasks/v0.1.0/13-release-0.1.0.md`
- Roadmap: `docs/roadmap/v0.1.0/README.md` (Phase 5 — Close)
- Previous branch: `docs/history/v0.1.0/12-chore-review-phase-1.md`
