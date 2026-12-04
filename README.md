# Merge & Monsters

**Version 0.6.1**

![Merge & Monsters banner](docs/screenshots/banner.png)

A browser-based retro pixel-art dungeon crawler RPG powered by live GitHub repository telemetry.

Your commits award hero XP. Open issues spawn monsters scaled by severity and age. Closing an issue defeats the active monster and awards gold. Everything runs in the browser with no server.

Built for the Kiroween **Frankenstein** category.

![Merge & Monsters sandbox gameplay](docs/screenshots/02-sandbox.png)

---

## Setup

Requires [Node.js](https://nodejs.org) 18+ and [pnpm](https://pnpm.io) 10.

```bash
git clone https://github.com/YonaZakkart/merge-and-monsters
cd merge-and-monsters
pnpm install
docker compose up -d postgres
cp .env.example .env
# Fill DATABASE_URL, APP_URL, GitHub OAuth credentials, and secrets.
pnpm --filter @mm/server prisma migrate dev
pnpm dev
```

Open `http://localhost:5173`. Register `http://localhost:3000/api/auth/callback` in your GitHub OAuth
App to use **Sign in with GitHub**. The sandbox works without OAuth.

---

## Play

### Connect a Repository

Enter a GitHub repository slug (`owner/repo`), `github.com/owner/repo`, or a full URL. Optionally add a Personal Access Token (PAT) for a higher API rate limit (5,000 req/hr vs 60 req/hr). The PAT is stored only in `sessionStorage` and cleared when the tab closes.

![Repository connect dialog](docs/screenshots/01-connect.png)

### Sandbox Mode

Click **Launch Dungeon Sandbox** to play with a pre-configured mock repository. No GitHub account or internet connection required. The sandbox controls drive the live dungeon: simulate commits and PR merges to damage the active boss and gain XP, or close an issue to advance to the next boss.

![Interactive dungeon preview](docs/screenshots/04-dungeon.png)

### Dungeon Controls

The interactive dungeon is the default engine from v0.2. The v0.1 arena remains available at
`http://localhost:5173/?engine=legacy`.

| Input | Action |
|-------|--------|
| `WASD` / arrow keys | Move the hero in 8 directions |
| `Space` | Attack in the facing direction |
| `Shift` | Dash |
| Walk into a door | Move to the connected room |
| **Mute** / **Unmute** button | Toggle all synthesized SFX |

Commit mobs chase and strike back. Dashing grants brief invulnerability, and defeating a mob awards
XP, gold, and Code Shards. The HUD tracks all three. Enter the dungeon by connecting a repository
or by launching the sandbox. The canvas must have focus for keyboard input; click it if the
controls stop responding.

![Combat against a commit mob](docs/screenshots/05-combat.png)

### Boss Fights

Each open issue becomes a boss in the final room. Bosses alternate a telegraphed charge lane and acid
pools; at 50% HP they enter phase 2 with faster attacks, shorter telegraphs, and more pools. Dashing
through a telegraph avoids the hit. Defeating the boss closes the issue and leaves a gold chest.

![Issue boss in phase 2](docs/screenshots/06-boss.png)

### Minimap

The left panel maps the dungeon as a snake. Gold rooms are visited, the bright ring is the current
room, the red node is the boss, and dark nodes are unexplored.

![Dungeon minimap](docs/screenshots/07-minimap.png)

### Hero Progression

- Commits award XP based on diff size: `floor(25 * ln(1 + lines_changed)) + 50 * merged_prs`
- Small, atomic commits give proportionally more XP per line than mega-diffs
- The repository's primary language determines the hero's weapon class
- Repository health (issue close ratio, README, CI) sets the hero's max HP

### Monster Combat

- Each open GitHub issue spawns a monster
- Monster HP: `base_hp * (1 + 0.15 * age_in_days)` (age capped at 60 days)
- `bug`/`critical` issues -> Regression Golem (150 base HP)
- `enhancement` issues -> Backlog Wraith (100 base HP)
- `documentation`/`chore` issues -> Debt Slime (75 base HP)
- Closing an issue defeats the active monster and awards gold
- When no open issues remain, a repeatable Training Dummy takes its place

### Interface Controls

| Input | Action |
|-------|--------|
| `Enter` in the connect dialog | Connect to the typed repository |
| `Tab` / `Shift+Tab` in the connect dialog | Cycle focus inside the dialog |
| **Mute** / **Unmute** button | Toggle all synthesized SFX |
| **Simulate Commit / PR Merge / Issue Close** | Drive the sandbox without GitHub |

The UI follows the browser language: English by default, Spanish when the browser is Spanish.

### Mobile

The HUD stacks above the viewport, sandbox controls, and combat log on narrow screens.

![Merge & Monsters on a mobile viewport](docs/screenshots/03-mobile.png)

---

## Development

```bash
pnpm dev                    # client + server
pnpm dev:client             # Vite only
pnpm dev:server             # Hono only
pnpm build                  # client and server
pnpm start                  # serve the production build
pnpm typecheck              # all workspaces
pnpm biome check --write .  # lint and format
pnpm test                   # client and server tests
docker compose up -d postgres
pnpm --filter @mm/server prisma migrate dev
```

Performance stress mode (30 extra mobs and an FPS counter):

```text
http://localhost:5173/?stress=30
```

---

## Deploy

The build output is a static folder. Deploy `dist/` to any CDN, GitHub Pages, Vercel, or Netlify.

```bash
pnpm build
# upload dist/ to your hosting
```

---

## Stack

- Vite + React 19 + TypeScript (strict) client
- Hono + Node.js server
- Prisma + PostgreSQL (OAuth, sessions, ETag cache)
- Tailwind CSS, Zustand, i18next
- Kaplay (60 FPS renderer)
- @octokit/rest (GitHub API)
- Web Audio API (synthesized SFX, zero audio files)
- Biome (lint + format)

---

## Roadmap

The planned path from the v0.1.0 prototype to the v1.0.0 action-RPG campaign is documented in
[`docs/roadmap/README.md`](docs/roadmap/README.md). Work integrates on the `dev` branch; `main` only
holds released versions.

---

## Documentation

Full architecture, decision records, roadmap, and task history live in `docs/`. Start at `docs/INDEX.md`.
