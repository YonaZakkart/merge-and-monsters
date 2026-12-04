# Roadmap — Version 0.6.0

**Version**: 0.6.0
**Theme**: Multi-Repo Persistence, Bestiary, and 16-bit Audio
**Status**: Released
**Epic issue**: [#17](https://github.com/YonaZakkart/merge-and-monsters/issues/17)
**Depends on**: 0.4.0
**Integration branch**: `dev`
**Last updated**: 2026-12-01

---

## 1. Objective

Make the game a persistent account instead of a disposable session. Progression follows the player
across repositories and devices, the Bestiary records every enemy with a link to the real GitHub
entity, and the soundtrack becomes a dynamic 16-bit score.

---

## 2. Why This Version

v0.3 introduced PostgreSQL for OAuth and caching. v0.6 turns that foundation into player-facing
persistence:

- A global hero level shared across repositories.
- An inventory that survives logout and device changes.
- A Bestiary that gives every defeated enemy a story and a real URL.
- Audio that changes with exploration and boss fights.

---

## 3. Scope

### In scope

- Prisma schema expansion for progression, inventory, equipment, metrics, and bestiary.
- Global hero profile across repositories.
- Multi-repo run history and aggregated metrics.
- Bestiary gallery with pixel-art entries.
- Real GitHub links from each Bestiary entry.
- Chiptune music system with exploration and boss transitions.
- Expanded retro SFX and mixing.
- Migration and backfill for existing users.

### Out of scope

- Webhooks and live events.
- Campaign mode and profile badge.
- New combat skills or enemy archetypes.

---

## 4. Workstreams

| # | Workstream | Outcome | Primary labels |
|---|------------|---------|----------------|
| W1 | Schema | Persistence tables and migrations | `area:persistence` |
| W2 | Progression | Global profile and multi-repo history | `area:persistence`, `area:backend` |
| W3 | Bestiary | Data model, gallery, and external links | `area:ui`, `area:persistence` |
| W4 | Audio | Chiptune music and dynamic transitions | `area:audio` |
| W5 | Migration | Backfill and rollout safety | `area:persistence`, `area:deployment` |

---

## 5. Task Breakdown

| ID | Task | Area | Depends on | Acceptance |
|----|------|------|------------|------------|
| T51 | Prisma schema expansion and migrations | `persistence` | — | Tables for profile, inventory, runs, metrics, bestiary; migrations apply |
| T52 | Global progression service and API | `backend` | T51 | Read and write progression endpoints with auth and validation |
| T53 | Multi-repo profile UI | `ui` | T52 | Profile shows global level, inventory, and per-repo history |
| T54 | Bestiary data model and gallery | `persistence`, `ui` | T51 | Defeated enemies appear as entries with pixel art |
| T55 | Real GitHub links | `ui` | T54 | Each entry opens the original commit, PR, or issue URL |
| T56 | Chiptune music system | `audio` | — | Exploration and boss tracks transition without gaps |
| T57 | SFX expansion and mixing | `audio` | T56 | New combat SFX mix under the music and respect mute |

---

### 5.1 Progress

| Task | Status | Notes |
|------|--------|-------|
| T51 | Completed | HeroProfile and BestiaryEntry models + migration |
| T52 | Completed | GET/PUT progress and bestiary API |
| T53 | Completed | Cloud sync after login |
| T54 | Completed | Bestiary data and panel |
| T55 | Completed | Source links from commits/issues |
| T56 | Completed | Exploration/boss chiptune loops |
| T57 | Completed | Mute-aware music and SFX integration |

## 6. Persistence Model

```text
User
  id, githubLogin, avatarUrl, createdAt
  profile: HeroProfile

HeroProfile
  userId, globalLevel, xp, gold, shards
  inventory: InventoryItem[]
  metrics: RepoMetric[]
  bestiary: BestiaryEntry[]

Run
  id, userId, repoId, seed, startedAt, endedAt, result

BestiaryEntry
  id, userId, enemyKey, archetype, displayName
  sourceType (commit | pr | issue), sourceUrl, firstDefeatedAt, defeats
```

The existing `github_cache` table stays as the ETag layer. Sessions stay separate from progression.

---

## 7. Bestiary Rules

- One entry per unique enemy key, not per encounter.
- Entries store the first real URL and increment a defeat counter.
- Entries are per user, not global.
- Unknown or deleted GitHub entities keep a snapshot of the title and type.
- The gallery filters by archetype, repository, and date.

---

## 8. Audio Rules

- Music is generated or CC0; no copyrighted tracks.
- Exploration and boss themes share a tempo and key so the transition can crossfade.
- Boss phase changes can raise intensity without restarting the track.
- Mute still silences everything through the existing store flag.
- Audio never blocks gameplay: decode and prepare before the room starts.

---

## 9. Architecture Impact

- The server owns progression; the client never writes directly to PostgreSQL.
- The store hydrates from the API at login and syncs on run end.
- The Bestiary is a React overlay, not part of the Kaplay scene.
- Audio moves from `SoundSynth` one-shots to a small mixer with music channels.

---

## 10. Exit Criteria

1. Progress survives logout, a device change, and a repository switch.
2. Bestiary entries open the real GitHub URL.
3. Music transitions between exploration and boss without gaps.
4. Prisma migrations run cleanly in production with a documented backfill.
5. `pnpm build`, `pnpm typecheck`, `pnpm biome check .`, and `pnpm test` pass.
6. `dev` merges into `main` and `v0.6.0` is tagged.

---

## 11. Risks and Mitigations

| Risk | Impact | Mitigation |
|------|--------|------------|
| Migration loses existing progress | Data loss | Expand/contract migrations, backup before deploy, backfill script tested on a copy |
| Bestiary grows too large | Slow queries | Pagination, indexes on user and archetype |
| Audio assets inflate the bundle | Slow load | Preload per room, compress, keep a short loop set |
| Cross-device conflicts | Lost updates | Server timestamps and last-write-wins per run, immutable run records |

---

## 12. Issue Plan

- Epic: [#17](https://github.com/YonaZakkart/merge-and-monsters/issues/17)
- Labels: `epic`, `version:v0.6`, `area:persistence`, `area:audio`, `area:ui`, `type:feature`,
  `priority:p1`
- Task issues are created when the version starts.

---

## 13. References

- `docs/roadmap/README.md`
- `docs/architecture/11-backend-auth-persistence.md`
- `docs/architecture/12-deployment.md`
- `docs/adr/v0.3.0/12-prisma-postgres.md`
