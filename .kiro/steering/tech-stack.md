---
inclusion: always
---

# Project Steering Rules — Merge & Monsters

## 1. Tooling

- **Package Manager:** Always use `pnpm` (`pnpm install`, `pnpm dev`, `pnpm build`). Never generate
  `package-lock.json` or `yarn.lock`.
- **Code Quality:** Use **Biome** (`biome.json`) for linting, formatting, and import sorting. Keep
  strict TypeScript (`"strict": true`, zero `any` types).
- **No** ESLint, Prettier, npm, or yarn.
- Dependencies are pinned and reviewed; no floating ranges that resolve to brand-new releases.

## 2. Architecture by Version

### v0.1.0 — shipped

- 100% client-side SPA: React 19 + TypeScript + Vite + Tailwind CSS.
- Custom HTML5 Canvas loop in `src/engine/`.
- Zustand store with `localStorage` persistence.
- Octokit in the browser with a `sessionStorage` PAT.

### v0.2.0 — interactive client

- Still client-only. No server, no database.
- **Kaplay** replaces the custom loop in `src/game-engine/`.
- Module split: `game-engine/`, `github-adapter/`, `ui-hud/`, `shared/`.
- The engine must not import React, call GitHub, or write to browser storage.
- The adapter must not import the engine or render UI.

### v0.3.0 and later — same-origin monorepo

- pnpm workspace with `client/`, `server/`, and `shared/`.
- **Server**: Node.js + Hono.
- **Database**: PostgreSQL + Prisma.
- **Auth**: GitHub OAuth App with server-side sessions.
- **Deploy**: one Render Web Service serving the API and the built client; PostgreSQL on Neon or
  Render.
- **Single origin**: no CORS. The client never calls GitHub directly after v0.3.
- **No serverless** for the main service: SSE and webhooks require a persistent Node process.
- **No separate frontend/backend deployments**: Hono serves `client/dist`.

## 3. Game Engine

- From v0.2, the runtime is Kaplay.
- The 60 FPS loop stays decoupled from React re-renders. React renders the HUD overlay only.
- Frame-level state lives inside the engine, not in Zustand.
- The store bridge is the only place that knows both Kaplay and Zustand.
- Dungeon generation is deterministic: no `Math.random()` in generation or combat.

## 4. Security

- GitHub tokens never reach the browser from v0.3 onward.
- Tokens are encrypted at rest with AES-256-GCM and redacted from logs.
- Session cookies are `HttpOnly`, `SameSite=Lax`, and `Secure` in production.
- Webhooks are verified with HMAC before parsing (v0.8).
- Secrets live in environment variables and are never committed.
- No token, cookie, or authorization header is logged.

## 5. Visual and Audio Palette

- UI wrapper uses minimalist off-black (`#0D0D0F`) and satin gold (`#D4AF37`).
- Pixel-art sprites and tiles use a restrained 16-bit palette.
- All retro SFX are synthesized natively via the Web Audio API.
- Music is generative or CC0. Zero copyrighted `.mp3`, `.wav`, or `.ogg` dependencies.
- Mute silences music and SFX through the existing store flag.

## 6. Forbidden

- ESLint, Prettier, npm, yarn lockfiles.
- Direct client-to-GitHub calls after v0.3.
- Tokens in `localStorage` or in client-visible payloads.
- Copyrighted audio assets.
- A second deployment origin or CORS configuration.
- Feature work outside the approved roadmap without an ADR.
