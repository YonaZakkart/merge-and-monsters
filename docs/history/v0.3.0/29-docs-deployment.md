# 29 — docs/0.3.0-deployment

**Branch**: `docs/0.3.0-deployment`
**Status**: Merged
**PR**: #51
**Owner**: Y
**Version**: 0.3.0
**Date**: 2026-12-04

---

## Objective

T31/T32 documentation: update the public setup and deployment docs for the client/server workspace
and leave the private deployment guide requested for the v0.3.0 close.

---

## What Was Done

- Added `private/despliegue.md` (ignored) with the full local, OAuth, Neon, and Render guide.
- Updated the README setup for PostgreSQL, `.env`, Prisma migrations, OAuth callback, and workspace
  commands.
- Updated `docs/architecture/12-deployment.md` to the `@mm/client` / `@mm/server` filters and the
  new build script.

---

## Verification

- [x] Relative documentation links resolve
- [x] `private/` is ignored and not staged
- [x] Commands match the workspace scripts

---

## References

- Roadmap: `docs/roadmap/v0.3.0/README.md` (T31/T32)
- Epic: [#15](https://github.com/YonaZakkart/merge-and-monsters/issues/15)
- Previous branch: `docs/history/v0.3.0/28-feature-pr-boss.md`
