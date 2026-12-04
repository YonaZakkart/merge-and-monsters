# 31 — fix/0.3.1-render-cjs

**Branch**: `fix/0.3.1-render-cjs`
**Status**: Merged
**PR**: https://github.com/YonaZakkart/merge-and-monsters/pull/55
**Owner**: Y
**Version**: 0.3.1
**Date**: 2026-12-04

---

## Objective

Fix the Render production crash: the ESM server imported `PrismaClient` as a named export from the
CommonJS `@prisma/client` package under Node 26.

---

## Root Cause

`tsup` emitted an ESM bundle with:

```js
import { PrismaClient } from '@prisma/client';
```

`@prisma/client` is CommonJS and does not expose reliable named ESM exports. Node 26 rejected the
named import at startup. Render also defaulted to Node 26, newer than the tested runtime.

---

## What Was Done

- Server build switched to **CommonJS**:
  - `tsup --format cjs`
  - removed `"type": "module"` from `server/package.json`
- The bundle now uses `require("@prisma/client")`.
- Added `.node-version` with `22.12.0` so Render uses the tested Node line.
- Bumped all workspace packages to `0.3.1`.
- Updated the private deployment guide with the Node version and build note.

---

## Verification

- [x] `pnpm --filter @mm/server build` emits CommonJS and `require("@prisma/client")`
- [x] `PORT=3100 node server/dist/index.js` starts
- [x] `GET /api/health` returns 200 with `database:false` when no DB is configured
- [x] `pnpm -r typecheck`
- [x] `pnpm test`
- [x] `pnpm build`
- [x] Render build command remains `pnpm install --frozen-lockfile && pnpm build`
- [x] Render start command remains `pnpm start`

---

## References

- Private guide: `private/despliegue.md`
- Deployment: `docs/architecture/12-deployment.md`
- Previous branch: `docs/history/v0.3.0/30-chore-release-0.3.0.md`
