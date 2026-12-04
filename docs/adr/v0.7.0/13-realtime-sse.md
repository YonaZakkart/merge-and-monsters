# 13 — SSE First for Realtime Events

**Date**: 2026-12-01
**Status**: Accepted
**Version**: 0.7.0
**Area**: realtime

---

## Context

v0.8.0 delivers GitHub webhook effects to a live run: a push drops supplies, a closed issue damages a
boss, a failed Action starts an ambush, and a release opens a vault. The server receives events and
must push them to the browser.

The traffic is almost entirely server-to-client. The client already communicates actions over normal
HTTP.

---

## Decision

Use **Server-Sent Events (SSE)** as the first realtime transport:

- Endpoint: `GET /api/events`, authenticated by session.
- Heartbeat every 20 seconds.
- Reconnect with `Last-Event-ID` and replay from `event_outbox`.
- Exponential backoff with jitter on the client.
- WebSockets are only introduced if bidirectional low-latency traffic becomes a requirement.

---

## Rationale

- SSE works over plain HTTP and is easier to operate behind proxies than WebSockets.
- Native `EventSource` reconnects automatically.
- The event flow is one-way, so WebSocket complexity is unnecessary.
- The server already runs on a persistent Node process on Render.
- Replay and idempotency are straightforward with an outbox table.

---

## Alternatives Considered

- **WebSockets.** Bidirectional and low latency, but more infrastructure and reconnect logic for a
  one-way flow. Deferred.
- **Polling.** Simple, but adds latency, wastes rate limit, and contradicts the "live" goal.
- **Push notifications / service worker.** Not suited to an in-tab game session.
- **Third-party realtime service.** Extra dependency and cost for a small feature.

---

## Consequences

- The server must keep connections open and handle backpressure.
- Horizontal scaling requires Redis pub/sub for fan-out.
- Proxies must not buffer the stream; heartbeats keep it alive.
- Replay storage is bounded and pruned.
- WebSockets remain an option without changing the event contract.

---

## References

- `docs/architecture/13-realtime-events.md`
- `docs/architecture/12-deployment.md`
- `docs/roadmap/v0.7.0/README.md`
