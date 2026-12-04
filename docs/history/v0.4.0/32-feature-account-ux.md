# 32 — feat/0.4.0-account-ux

**Branch**: `feat/0.4.0-account-ux`
**Status**: Merged
**PR**: #59
**Owner**: Y
**Version**: 0.4.0
**Date**: 2026-12-04

---

## Objective

Start v0.4.0 with T41/T42/T45: GitHub identity, repository picker, explore-by-URL, and the account
header.

---

## What Was Done

- Server `GET /api/repos` lists the authenticated user's public repositories.
- Client session loading via `/api/me`; repositories loaded after login.
- Hero name uses the GitHub login when signed in.
- Header shows avatar, `@login`, **Sign out**, and **Change repository**.
- Connect modal:
  - shows **Signed in as @login**
  - dropdown of the user's public repositories
  - keeps the slug input for **explore another repository**
  - hides the OAuth link when signed in
  - hides the PAT field for OAuth sessions
- English and Spanish strings.
- Store and modal tests.

---

## Verification

- [x] `pnpm -r typecheck`
- [x] `pnpm test` (170 client + 3 server tests)
- [x] `pnpm build`
- [x] `/api/repos` requires a session

---

## Known Gaps

- Repository list pagination beyond 100 repos.
- Developer passives (T44), repo-health hero level (T43), skills, forge, inventory, and allies are
  still pending for v0.4.0.

---

## References

- Epic: [#16](https://github.com/YonaZakkart/merge-and-monsters/issues/16)
- Roadmap: `docs/roadmap/v0.4.0/README.md`
- Previous branch: `docs/history/v0.3.0/31-fix-render-cjs.md`
