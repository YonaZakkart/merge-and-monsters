# Target Platform Architecture — v0.3 and Beyond

**Last updated**: 2026-12-01
**Status**: Target — not implemented yet
**Applies from**: v0.3.0 (v0.2.0 stays client-only)
**Supersedes**: the runtime topology described in `00-overview.md` for versions after v0.2

---

## 1. Purpose

This document describes the platform the roadmap builds toward: a client-side action-RPG engine fed
by a GitHub adapter, with a small server for OAuth, caching, persistence, and live events. It is the
reference for v0.2 onward and the migration target for v0.3.

---

## 2. Three Decoupled Modules

| Module | Responsibility | Must not |
|--------|----------------|----------|
| `github-adapter/` | Call the GitHub REST API, normalize commits, PRs, issues, and the repository tree into `DungeonSeed`, `EnemyBlueprint`, and `LootDrop` | Import the engine, render UI, or own game state |
| `game-engine/` | Run the 60 FPS simulation: rooms, entities, collisions, combat, camera, particles | Import React, call the GitHub API, or write to `localStorage` |
| `ui-hud/` | Render the React HUD, menus, inventory, bestiary, and connect flow | Run the game loop or fetch raw GitHub payloads |

Contracts live in `shared/` and are plain TypeScript types with no runtime dependencies.

---

## 3. Repository Layout

### v0.2.0 — client-only, Kaplay engine

```text
src/
├── game-engine/
│   ├── scenes/
│   ├── entities/
│   ├── systems/
│   ├── generation/
│   └── input/
├── github-adapter/
│   ├── client.ts
│   ├── tree.ts
│   ├── dungeon.ts
│   └── sandbox.ts
├── ui-hud/
│   ├── components/
│   └── store/
├── shared/
│   └── contracts.ts
├── App.tsx
└── main.tsx
```

The existing `src/services/`, `src/store/`, `src/components/`, and `src/engine/` are migrated into
these folders in T14–T15. The public entry point stays `src/main.tsx` until v0.3.

### v0.3.0 — pnpm workspace with a server

```text
client/
├── src/
│   ├── game-engine/
│   ├── github-adapter/
│   ├── ui-hud/
│   └── main.tsx
└── vite.config.ts

server/
├── src/
│   ├── index.ts
│   ├── routes/
│   ├── auth/
│   ├── github/
│   ├── db/
│   └── events/
├── prisma/
│   ├── schema.prisma
│   └── migrations/
└── tsconfig.json

shared/
└── src/contracts.ts

pnpm-workspace.yaml
package.json
docker-compose.yml
```

The root `package.json` orchestrates the workspace. The client never imports server code; both import
`shared/`.

---

## 4. Dependency Rules

```
ui-hud ──► shared ◄── game-engine
   │                     ▲
   └──► github-adapter ──┘
              │
              ▼
        GitHub REST API
```

- `game-engine` may import `shared` and pure helpers. It may not import `ui-hud` or `github-adapter`.
- `github-adapter` may import `shared`. It may not import `game-engine` or `ui-hud`.
- `ui-hud` may import `shared`, the store, and the adapter's public functions. It may not import
  engine internals.
- `server` may import `shared`. It may not import `client` code.
- Enforced by Biome import rules and a CI check on forbidden edges.

---

## 5. Runtime Topology

### Development (v0.3+)

```text
Browser ──► Vite dev server :5173
                │  /api/* proxy
                ▼
          Hono server :3000 ──► PostgreSQL (Docker)
                │
                └──► GitHub API
```

- The browser only talks to the Vite origin.
- Vite proxies `/api` to Hono, so the client code has no environment-specific URLs.
- OAuth callback is `http://localhost:3000/api/auth/callback`.

### Production

```text
Browser ──► Render Web Service (Hono)
                ├── /api/*        -> API routes
                ├── /api/events   -> SSE (v0.8)
                └── /*            -> client/dist static files
                │
                ├──► PostgreSQL (Neon or Render)
                └──► GitHub API
```

One origin means no CORS, first-party cookies, and one deploy. The Node process is persistent, which
is required for SSE and webhooks in v0.8.

---

## 6. Data Flow

```text
GitHub REST API
      │
      ▼
github-adapter
  ├── tree + repo metadata ──► DungeonSeed (rooms, biomes, boss)
  ├── commits ───────────────► EnemyBlueprint[] (mobs, allies)
  ├── pull requests ─────────► EliteBlueprint / LootDrop[]
  └── issues ────────────────► BossBlueprint (archetype, phases)
      │
      ▼
game-engine (Kaplay)
  ├── reads the seed, builds rooms and entities
  ├── emits combat, loot, roomClear, bossPhase events
  └── writes run state through the store bridge
      │
      ▼
ui-hud (React + Zustand)
  └── renders HUD, log, inventory, bestiary
```

The adapter never pushes data into the engine frame by frame. It produces a seed when a run starts;
the engine owns the simulation from then on.

---

## 7. Store Boundary

The Zustand store remains the shared state boundary:

- The engine reads run state through a narrow bridge (`getState()` reads plus explicit event
  dispatch), never through React hooks.
- React subscribes to the store normally.
- The bridge is the only place that knows both Kaplay and Zustand.
- Frame-level state (positions, cooldowns, particles) lives inside the engine, not in the store.
- The store carries the generated `DungeonSeed` for the active run; it is transient and rebuilt on
  connect or sandbox launch.

---

## 8. Migration Path

| Version | Change |
|---------|--------|
| v0.2.0 | Rename and reorganize `src/` into `game-engine/`, `github-adapter/`, `ui-hud/`, `shared/`; replace the custom loop with Kaplay (now the default; the v0.1 arena stays behind `?engine=legacy`) |
| v0.3.0 | Move client code under `client/`, add `server/` and `shared/`, introduce the pnpm workspace and single-origin build |
| v0.6.0 | Expand persistence behind the server API; the client hydrates at login |
| v0.8.0 | Add the event bus and SSE route on the server |

Each step is a separate release with a full regression gate.

---

## 9. Non-Goals

- A native mobile app. The web client is responsive and gains touch controls in v1.0.
- A custom physics engine. Kaplay provides collisions and tilemaps.
- Microservices. One server process until scale requires otherwise.
- Multiplayer. Co-author allies are NPCs, not networked players.

---

## 10. References

- `docs/adr/v0.2.0/07-engine-kaplay.md`
- `docs/adr/v0.2.0/09-dev-integration-branch.md`
- `docs/adr/v0.3.0/10-monorepo-single-origin.md`
- `docs/architecture/09-procedural-dungeons.md`
- `docs/architecture/10-combat-and-entities.md`
- `docs/architecture/11-backend-auth-persistence.md`
- `docs/architecture/12-deployment.md`
