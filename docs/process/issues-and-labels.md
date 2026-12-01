# Issues and Labels

**Last updated**: 2026-12-01
**Applies from**: v0.2.0

---

## 1. Purpose

GitHub Issues are the source of truth for planned work. Every version has one epic issue; executable
tasks are created from that epic when the version starts. Every branch references an issue.

This document defines the label taxonomy, the issue format, and the link between issues, branches,
and PRs.

---

## 2. Label Taxonomy

### Type

| Label | Meaning | Color |
|-------|---------|-------|
| `type:feature` | New gameplay or platform capability | `#A2EEEF` |
| `type:bug` | Defect in shipped or planned behavior | `#D73A4A` |
| `type:chore` | Tooling, dependencies, maintenance | `#FEF2C0` |
| `type:docs` | Documentation-only work | `#0075CA` |
| `type:spike` | Time-boxed investigation with a decision | `#E4E669` |
| `epic` | Large multi-task milestone | `#6F42C1` |

### Version

| Label | Version |
|-------|---------|
| `version:v0.2` | 0.2.0 |
| `version:v0.3` | 0.3.0 |
| `version:v0.4` | 0.4.0 |
| `version:v0.6` | 0.6.0 |
| `version:v0.8` | 0.8.0 |
| `version:v1.0` | 1.0.0 |

### Area

| Label | Scope |
|-------|-------|
| `area:engine` | Kaplay, physics, combat, generation |
| `area:telemetry` | GitHub adapter and event mapping |
| `area:ui` | React HUD, menus, overlays |
| `area:backend` | Hono routes and static serving |
| `area:auth` | OAuth, sessions, token handling |
| `area:persistence` | Prisma, PostgreSQL, progression |
| `area:audio` | Music and synthesized SFX |
| `area:deployment` | Render, Neon, Docker, environments |
| `area:realtime` | Webhooks, SSE, WebSockets |
| `area:security` | Auth hardening, signatures, secrets |
| `area:docs` | Architecture, roadmap, user docs |

### Priority

| Label | Meaning |
|-------|---------|
| `priority:p0` | Blocks the version |
| `priority:p1` | Important for the version |
| `priority:p2` | Nice to have |

GitHub's default labels (`bug`, `enhancement`, `documentation`, `good first issue`, `help wanted`,
`question`) remain available but are not used for roadmap tracking.

---

## 3. Issue Naming

```text
[vX.Y] Short imperative title
```

Examples:

- `[v0.2] Interactive core and procedural dungeon rooms`
- `[v0.3] Full telemetry: PRs, boss labels, OAuth, and deployment`
- `[v0.4] Add Force Push skill`

Task issues inherit the version prefix of their epic.

---

## 4. Epic Issue Format

Every version has exactly one epic with:

- **Objective** — one paragraph.
- **Scope** — checklist of the version deliverables.
- **Acceptance criteria** — measurable conditions for closing the version.
- **Dependencies** — previous version and ADRs.
- **Out of scope** — what is explicitly deferred.
- **Documentation** — links to the roadmap and architecture docs on `dev`.

Labels: `epic`, `version:vX.Y`, `type:feature`, `priority:p0` or `p1`, plus the relevant `area:*`
labels.

---

## 5. Task Issue Format

Created when the version starts:

- **Parent epic** — link to the epic.
- **Objective** — one outcome.
- **Acceptance criteria** — testable conditions.
- **Files or modules** — expected touch points.
- **Labels** — `version:*`, `area:*`, `type:*`, `priority:*`.
- **Branch** — the branch that implements it.

A task issue should fit one branch and one PR. If it does not, split it.

---

## 6. Epic Registry

| Version | Epic | Title |
|---------|------|-------|
| 0.2.0 | [#14](https://github.com/YonaZakkart/merge-and-monsters/issues/14) | Interactive core and procedural dungeon rooms |
| 0.3.0 | [#15](https://github.com/YonaZakkart/merge-and-monsters/issues/15) | Full telemetry: PRs, boss labels, OAuth, and deployment |
| 0.4.0 | [#16](https://github.com/YonaZakkart/merge-and-monsters/issues/16) | RPG progression, Git skills, and inventory |
| 0.6.0 | [#17](https://github.com/YonaZakkart/merge-and-monsters/issues/17) | Multi-repo persistence, bestiary, and 16-bit audio |
| 0.8.0 | [#18](https://github.com/YonaZakkart/merge-and-monsters/issues/18) | Live sync: GitHub webhooks and CI/CD events |
| 1.0.0 | [#19](https://github.com/YonaZakkart/merge-and-monsters/issues/19) | Campaign mode, polish, and profile card |

---

## 7. Issues, Branches, and PRs

- Branch format: `<type>/<version>-<slug>` (for example `feature/0.2.0-dungeon-generator`).
- The PR body includes `Closes #N` when the branch completes the issue.
- The PR base is `dev`, except for hotfixes cut from `main`.
- The history file `docs/history/<version>/NN-type-name.md` links the issue and the PR.
- An issue is closed only when its acceptance criteria are met and the PR is merged.

---

## 8. Triage

1. New work starts as an issue with a version label and an area label.
2. Priority is assigned by the release owner.
3. Issues without a version label stay in the backlog and are not scheduled.
4. Blocked issues get a comment with the blocker and keep their priority.
5. Completed epics close when the version tag is published.

---

## 9. Milestones

GitHub milestones mirror versions (`v0.2.0`, `v0.3.0`, ...). The epic and its task issues belong to
the milestone of their version. A milestone closes when the version is tagged on `main`.

---

## 10. References

- `docs/roadmap/README.md`
- `.kiro/steering/conventions.md`
- `.kiro/steering/agents.md`
