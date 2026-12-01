# Roadmap — Version 1.0.0

**Version**: 1.0.0
**Theme**: Campaign, Polish, and Profile Card
**Status**: Planned
**Epic issue**: [#19](https://github.com/YonaZakkart/merge-and-monsters/issues/19)
**Depends on**: 0.8.0
**Integration branch**: `dev`
**Last updated**: 2026-12-01

---

## 1. Objective

Ship the product. The campaign turns the player's public repositories into a world map, the game
feel reaches its final form, gamepad and touch controls land, and a dynamic badge lets players show
their hero on GitHub.

---

## 2. Why This Version

v0.2 through v0.8 build systems. v1.0 turns them into a campaign with a beginning, a difficulty
curve, and an ending:

- A world map of the player's most active public repositories.
- A final boss based on the repository with the most technical debt.
- Game feel polish and input support for keyboard, gamepad, and touch.
- A shareable hero card for READMEs.

---

## 3. Scope

### In scope

- Campaign "Git Universe" with progressive difficulty.
- Final boss derived from technical debt.
- Game feel polish: particles, floating numbers, hit-stop, screen shake.
- Gamepad support.
- Touch controls.
- Performance pass for 50+ entities.
- Dynamic badge or hero card endpoint (SVG/PNG).
- Final balance, accessibility, docs, and launch.

### Out of scope

- Post-1.0 features. They go to a v1.x backlog after release.

---

## 4. Workstreams

| # | Workstream | Outcome | Primary labels |
|---|------------|---------|----------------|
| W1 | Campaign | World map, progression, final boss | `area:engine`, `area:telemetry` |
| W2 | Input | Gamepad and touch controls | `area:engine`, `area:ui` |
| W3 | Game feel | Particles, numbers, hit-stop, shake | `area:engine` |
| W4 | Performance | 60 FPS with 50+ entities | `area:engine` |
| W5 | Profile card | Badge endpoint and rendering | `area:backend`, `area:ui` |
| W6 | Launch | Balance, accessibility, docs, release | `area:docs`, `area:deployment` |

---

## 5. Task Breakdown

| ID | Task | Area | Depends on | Acceptance |
|----|------|------|------------|------------|
| T55 | Campaign world map | `engine`, `telemetry` | — | Repositories render as nodes with difficulty and unlock rules |
| T56 | Final boss and tech-debt score | `engine`, `telemetry` | T55 | The most indebted repository produces the final boss |
| T57 | Game feel polish | `engine` | — | Particles, floating numbers, hit-stop, and shake tuned |
| T58 | Gamepad support | `engine` | T57 | Movement, attack, dash, and skills map to a standard gamepad |
| T59 | Touch controls | `engine`, `ui` | T57 | Virtual stick and action buttons work on mobile |
| T60 | Performance pass | `engine` | T57 | 60 FPS with 50+ entities on the reference laptop |
| T61 | Badge and hero card endpoint | `backend`, `ui` | — | SVG/PNG renders level, class, and bosses for a README |
| T62 | Balance, accessibility, and launch | `docs`, `deployment` | T55–T61 | Final regression, docs, tag, and release notes |

---

## 6. Campaign Model

```text
Git Universe
  -> selects the player's most active public repositories (top N by recent activity)
  -> each repository becomes a node on the world map
  -> difficulty scales with size, open issues, and staleness
  -> clearing a node unlocks the next
  -> the final node is the repository with the highest technical-debt score
```

Technical-debt score inputs:

- Open issue age and count.
- Failed or missing CI workflows.
- Missing README or license.
- Large unreleased diff.
- Stale branches.

The score is deterministic for a given snapshot and is shown in the node tooltip.

---

## 7. Input Support

| Input | Actions |
|-------|---------|
| Keyboard | WASD or arrows to move; attack, dash, and three skills on configurable keys |
| Gamepad | Left stick to move; face buttons for attack, dash, and skills; start to pause |
| Touch | Virtual stick on the left; attack, dash, and skill buttons on the right |

Input mapping is stored per user and respects the existing accessibility settings.

---

## 8. Profile Card

- Endpoint: `GET /api/card/:login.svg` and `GET /api/card/:login.png`.
- Content: hero name, class, level, repositories cleared, bosses defeated, and a retro border.
- Data comes from the persisted profile in PostgreSQL.
- The SVG is cacheable and safe for README embedding.
- A PNG fallback is generated for clients that do not render SVG.

---

## 9. Architecture Impact

- Campaign state is a new persisted layer above individual runs.
- The engine gains an input abstraction so keyboard, gamepad, and touch share one action map.
- The card endpoint is read-only and does not require a session; it exposes only public profile data.
- No new runtime services are required beyond v0.8.

---

## 10. Exit Criteria

1. The full campaign is playable from the first repository to the final boss.
2. 60 FPS with 50+ entities on the reference laptop.
3. Gamepad and touch input work across the campaign.
4. The badge renders in a GitHub README.
5. Final balance, accessibility, and documentation are complete.
6. `dev` merges into `main`, `v1.0.0` is tagged, and the GitHub Release is published.

---

## 11. Risks and Mitigations

| Risk | Impact | Mitigation |
|------|--------|------------|
| Campaign scope expands indefinitely | Slips launch | Freeze the repository count and node rules at the start of the version |
| Gamepad and touch double the input work | Slips launch | One action map; input adapters only |
| Performance regresses with polish | Frame drops | Profile after each system; entity caps and pooling |
| Badge endpoint is abused | Cost and rate limits | Cache by login and snapshot, public data only, CDN headers |
| Final boss is unreachable for small accounts | Bad ending | Minimum difficulty floor and a sandbox campaign fallback |

---

## 12. Issue Plan

- Epic: [#19](https://github.com/YonaZakkart/merge-and-monsters/issues/19)
- Labels: `epic`, `version:v1.0`, `area:engine`, `area:ui`, `area:backend`, `area:deployment`,
  `area:docs`, `type:feature`, `priority:p0`
- Task issues are created when the version starts.

---

## 13. References

- `docs/roadmap/README.md`
- `docs/architecture/08-target-platform.md`
- `docs/architecture/10-combat-and-entities.md`
- `docs/architecture/12-deployment.md`
