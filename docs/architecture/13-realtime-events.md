# Realtime Events — Webhooks and SSE

**Last updated**: 2026-12-01
**Status**: Target — implemented in v0.8.0
**Related**: ADR 13, `docs/architecture/11-backend-auth-persistence.md`

---

## 1. Purpose

Define how GitHub events reach a live run: webhook intake, signature verification, event mapping,
SSE delivery, replay, and operational safeguards.

---

## 2. Event Sources

| Source | Delivery | Examples |
|--------|----------|----------|
| GitHub webhooks | `POST /api/webhooks/github` | `push`, `issues.closed`, `workflow_run.completed`, `release.published` |
| Server polls (fallback) | Scheduled fetch | Repositories without webhooks |
| Client actions | HTTP | Room clear, boss phase, run end |

Webhooks are optional. A repository without a webhook still works with the snapshot model.

---

## 3. Webhook Intake

```text
POST /api/webhooks/github
  -> read raw body (max 1 MB)
  -> verify X-Hub-Signature-256 with WEBHOOK_SECRET
  -> reject if invalid
  -> dedupe by X-GitHub-Delivery
  -> store the event in webhook_events
  -> map to a game event
  -> publish to the user's SSE channel
  -> return 202
```

Rules:

- Verify the signature against the raw body before parsing JSON.
- Reject deliveries older than 10 minutes to limit replay.
- Store the delivery ID with a unique constraint for idempotency.
- Respond quickly; heavy work happens asynchronously.
- Log the delivery ID, event type, and repository, never the secret.

---

## 4. Event Mapping

| GitHub event | Condition | Game event | Effect |
|--------------|-----------|------------|--------|
| `push` | Connected branch | `supply.drop` | Health pack or reinforcements |
| `issues.closed` | Issue matches a queued boss | `boss.critical` | Massive damage to that boss |
| `workflow_run.completed` | `failure` | `room.ambush` | Timed ambush |
| `workflow_run.completed` | `success` | `buff.shield` | Temporary shield |
| `release.published` | Any | `vault.open` | Treasure vault |
| `pull_request.closed` | Merged | `loot.altar` | Loot altar appears |

Events that arrive outside a run are queued in `event_outbox` and applied at the next room entry.

---

## 5. SSE Delivery

- Endpoint: `GET /api/events`, authenticated by session.
- Content type: `text/event-stream`.
- Message format:

```text
id: 42
event: game
data: {"type":"boss.critical","payload":{"bossId":"issue:123","damage":500}}
```

- Heartbeat comment every 20 seconds.
- Client reconnects with `Last-Event-ID`; the server replays from `event_outbox`.
- Exponential backoff with jitter, capped at 30 seconds.
- The client bridge translates messages into store actions.

### Why SSE

- Traffic is server-to-client only.
- It works over plain HTTP and survives proxies better than WebSockets.
- Native `EventSource` reconnects automatically.
- WebSockets remain an option if bidirectional low-latency traffic appears.

---

## 6. Fan-Out

- Single instance: in-memory map of `userId -> Set<connection>`.
- Multiple instances: Redis pub/sub channel per user, with each instance forwarding to its local
  connections.
- Event payloads are small and carry IDs, not full entities.
- Backpressure: drop and coalesce low-priority events for slow consumers; never buffer without bound.

---

## 7. Data Model

```prisma
model WebhookEvent {
  id         String   @id @default(cuid())
  deliveryId String   @unique
  event      String
  repo       String
  payload    Json
  receivedAt DateTime @default(now())
  processed  Boolean  @default(false)
}

model EventOutbox {
  id        BigInt   @id @default(autoincrement())
  userId    String
  type      String
  payload   Json
  createdAt DateTime @default(now())
}
```

`EventOutbox` is pruned after 24 hours or 1,000 events per user.

---

## 8. Security

| Risk | Control |
|------|---------|
| Forged webhook | HMAC SHA-256 signature verification |
| Replay | Delivery ID uniqueness and 10-minute window |
| Payload abuse | 1 MB limit, schema validation, unknown events ignored |
| Cross-user leakage | Events are scoped by repository ownership and user ID |
| SSE hijacking | Session cookie plus origin check |
| Secret exposure | Environment variable, rotation procedure, redacted logs |

---

## 9. Operations

- Alert on signature failures above a threshold.
- Alert on webhook processing lag above 30 seconds.
- Dashboard: events received, events applied, SSE connections, reconnect rate.
- Runbook: rotate `WEBHOOK_SECRET`, re-register hooks, replay a delivery, disable a noisy repo.

---

## 10. Testing

- Fixture payloads for every supported event.
- Signature tests: valid, invalid, missing, stale.
- Idempotency tests: the same delivery twice produces one effect.
- SSE tests: connect, receive, disconnect, reconnect with `Last-Event-ID`.
- End-to-end: local tunnel or GitHub's redeliver feature against a preview deploy.

---

## 11. References

- `docs/adr/v0.7.0/13-realtime-sse.md`
- `docs/architecture/11-backend-auth-persistence.md`
- `docs/architecture/12-deployment.md`
- `docs/roadmap/v0.8.0/README.md`
