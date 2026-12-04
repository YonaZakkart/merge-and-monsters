# Roadmap — Version 0.8.0

**Version**: 0.7.0
**Theme**: Live Sync with GitHub Webhooks and CI/CD Events
**Status**: Released
**Epic issue**: [#18](https://github.com/YonaZakkart/merge-and-monsters/issues/18)
**Depends on**: 0.6.2
**Integration branch**: `dev`
**Last updated**: 2026-12-01

---

## 1. Objective

Connect the real development workflow to the running game. A push, a closed issue, a failed Action,
or a new release changes the dungeon while the player is inside it.

---

## 2. Why This Version

Until v0.6 the game reads a snapshot of GitHub. v0.8 makes it react to events:

- Push while playing -> health pack or reinforcements.
- Issue closed -> a massive critical hit on the matching boss.
- Failed GitHub Action -> a timed ambush room.
- Release tag -> a treasure vault.

The server introduced in v0.3 is a persistent Node process on Render, which is exactly what webhooks
and SSE need. No serverless migration is required.

---

## 3. Scope

### In scope

- Hono webhook endpoint with HMAC signature verification.
- Idempotency and replay protection by delivery ID.
- Optional GitHub webhook setup flow.
- Event mapping for push, issue close, workflow run, and release.
- SSE stream from server to client with reconnect and heartbeat.
- Per-user event channels and backpressure handling.
- Security review and operations runbook.

### Out of scope

- Campaign mode, final polish, profile badge.
- New combat systems or content beyond the event reactions.

---

## 4. Workstreams

| # | Workstream | Outcome | Primary labels |
|---|------------|---------|----------------|
| W1 | Webhook intake | Verified, idempotent endpoint | `area:backend`, `area:security` |
| W2 | Event mapping | GitHub events become game events | `area:telemetry` |
| W3 | Delivery | SSE stream and client reconnect | `area:realtime` |
| W4 | Security | Signature, secrets, replay, payload limits | `area:security` |
| W5 | Operations | Runbook, monitoring, failure handling | `area:deployment` |

---

## 5. Task Breakdown

| ID | Task | Area | Depends on | Acceptance |
|----|------|------|------------|------------|
| T58 | Webhook endpoint and signature verification | `backend`, `security` | — | Valid signatures accepted; invalid rejected and logged |
| T59 | Webhook setup flow | `backend`, `ui` | T58 | User can register and remove a webhook from the app |
| T60 | Push and issue-close events | `telemetry` | T58 | Push drops a health pack; issue close hits the boss |
| T61 | CI/CD room events | `telemetry` | T58 | Failed Action starts an ambush; release opens a vault |
| T62 | SSE stream and reconnect | `realtime` | T58 | Client reconnects with `Last-Event-ID` and heartbeat |
| T63 | Security hardening | `security` | T58–T62 | Threat model, secret rotation, replay window, rate limits |
| T64 | Ops runbook and observability | `deployment` | T62 | Dashboards, alerts, and a failure runbook |

---

## 6. Event Mapping

| GitHub event | Condition | Game effect |
|--------------|-----------|-------------|
| `push` | Any commit on the connected branch | Drops a health pack or reinforcements in the current room |
| `issues.closed` | Issue matches a queued boss | Massive critical hit on that boss |
| `workflow_run.completed` | Conclusion `failure` | Timed ambush room |
| `workflow_run.completed` | Conclusion `success` | Temporary shield buff |
| `release.published` | Any release | Treasure vault with a guaranteed item |
| `pull_request.closed` | Merged | Loot altar appears |

Events that arrive before a run starts are queued and applied on the next room entry.

---

## 7. Delivery Design

- Transport: **SSE first** (ADR 13). Server-to-client only; the client sends actions over normal HTTP.
- Endpoint: `GET /api/events` with session auth.
- Heartbeat every 20 seconds; reconnect with exponential backoff.
- `Last-Event-ID` replays missed events from a short-lived table.
- One channel per user; a single Node instance keeps an in-memory bus. If the service scales
  horizontally, Redis pub/sub becomes the fan-out layer.
- Payloads are small JSON messages with an event type and a game delta.

---

## 8. Architecture Impact

- New `webhook_events` table for delivery IDs and replay.
- New `event_outbox` table for SSE replay.
- The server gains a small event bus and an SSE route.
- The client gains an event bridge that translates server events into store actions.
- No polling loop remains for live events.

---

## 9. Exit Criteria

1. End-to-end webhook delivery changes live game state.
2. Invalid signatures are rejected and logged.
3. SSE reconnects automatically after network loss.
4. No polling loop remains for live events.
5. Threat model and operations runbook are documented.
6. `pnpm build`, `pnpm typecheck`, `pnpm biome check .`, and `pnpm test` pass.
7. `dev` merges into `main` and `v0.7.0` is tagged.

---

## 10. Risks and Mitigations

| Risk | Impact | Mitigation |
|------|--------|------------|
| Webhook secret leaks | Forged events | Secret rotation, HMAC verification, audit logs |
| Duplicate deliveries | Double rewards | Idempotency by `X-GitHub-Delivery` |
| SSE connection drops | Missed events | Heartbeat, `Last-Event-ID`, bounded replay buffer |
| Event flood | Server overload | Per-user rate limits and event coalescing |
| Public webhook endpoint abuse | Denial of service | Payload size limits, signature check before parsing, IP allowlist optional |

---

## 11. Issue Plan

- Epic: [#18](https://github.com/YonaZakkart/merge-and-monsters/issues/18)
- Labels: `epic`, `version:v0.8`, `area:backend`, `area:realtime`, `area:security`,
  `area:telemetry`, `type:feature`, `priority:p1`
- Task issues are created when the version starts.

---

## 12. References

- `docs/roadmap/README.md`
- `docs/architecture/13-realtime-events.md`
- `docs/adr/v0.7.0/13-realtime-sse.md`
- `docs/architecture/12-deployment.md`
