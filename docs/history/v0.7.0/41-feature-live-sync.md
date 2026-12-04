# 41 — feat/0.7.0-live-sync

**Branch**: `feat/0.7.0-live-sync`
**Status**: Merged
**PR**: #78
**Owner**: Y
**Version**: 0.7.0
**Date**: 2026-12-04

---

## What Was Done

- `POST /api/webhooks/github` with HMAC SHA-256 verification, delivery dedupe, and event mapping.
- `GET /api/events` SSE stream with session auth and heartbeat.
- Client `EventSource` connection after GitHub login.
- Live events: push → supply, issue closed → boss critical, failed Action → ambush, release → vault.
- Store applies heals, boss damage, gold/shards, or ambush damage and logs the event.
- Version 0.7.0 released.

## Verification

- `pnpm -r typecheck`
- `pnpm test`
- `pnpm build`
