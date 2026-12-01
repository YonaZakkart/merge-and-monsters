---
inclusion: always
---

# Work Conventions — Merge & Monsters

## 1. General Principles

1. Small, verifiable steps. No large unvalidated blocks.
2. Confirm objective, affected files, and success criteria before coding.
3. Reduce scope if errors appear. Fast progress only when changes are routine and stable.
4. Do not advance until the project compiles, passes typecheck, and is minimally documented.
5. All code, commits, PRs, comments, and UI text must be in **English**.
6. Internal documentation (`docs/`) may contain English only; this project has no private Spanish-only folder.
7. No emojis in UI, commits, or comments.
8. Branches by purpose and version. Format: `<type>/<version>-<slug>` (e.g. `feature/0.2.0-dungeon-generator`, `fix/0.1.1-xp-overflow`).
9. Branches branch off `dev` and return to `dev` via PR. `main` only receives released versions.
10. Biome only. No ESLint, no Prettier.
11. Frequent atomic commits. One commit per verified logical block. Larger branches require more commits.
12. Every branch references a GitHub issue. New work starts as an issue with version and area labels.

## 2. i18n

- All user-visible text goes through the `t()` helper. No string literals rendered directly in JSX.
- Supported locales: `en` (source, fallback) and `es` (Spanish translation).
- Both locales must be updated in the same commit that introduces a UI string.
- Until v0.3, locale files live in `src/lib/i18n/locales/`. From v0.3 they move to
  `client/src/lib/i18n/locales/`.

## 3. Commit Convention

Format: `type(scope): short description`

| Type | Use |
|------|-----|
| `feat` | New functionality |
| `fix` | Bug fix |
| `refactor` | Behavior-neutral restructure |
| `docs` | Documentation only |
| `test` | Add or modify tests |
| `chore` | Config, deps, scripts, tooling |
| `build` | Build system or dependency changes |
| `ci` | Pipeline changes |

Examples:
```
feat(engine): add sprite animation loop for hero idle state
fix(telemetry): clamp delta lines to prevent XP overflow
docs(readme): add architecture diagram
chore(deps): add octokit and zustand
```

## 4. Branch Strategy

| Branch | Purpose |
|--------|---------|
| `main` | Released versions only. Never commit directly. Deploy source. |
| `dev` | Long-lived integration branch for the next version. Never commit directly. |
| `feature/<version>-<slug>` | One feature or component per branch, cut from `dev`. |
| `fix/<version>-<slug>` | Bug fix on top of `dev`. |
| `chore/<version>-<slug>` | Config, review, tooling, documentation, cut from `dev`. |
| `chore/release-<version>` | Version close: bump, final docs, regression, cut from `dev`. |
| `refactor/<version>-<slug>` | Behavior-neutral restructure. |
| `docs/<version>-<slug>` | Documentation only. |
| `test/<version>-<slug>` | Tests only. |
| `hotfix/<version>-<slug>` | Urgent fix cut from `main`; merges to `main` and back to `dev`. |

Rules:
- Each branch has a single, bounded purpose.
- Before PR, the branch must be up to date with `dev` (or `main` for a hotfix).
- The PR base is `dev`, except for a release merge (`dev` -> `main`) and a hotfix (`main`).
- The agent pushes and opens the PR directly. Merges follow the release rules below.
- Never push directly to `main` or `dev`.
- Both branches must be protected: PR required, checks required.

### Version release flow

1. `chore/release-X.Y.Z` is cut from `dev` and closes the version.
2. The release PR merges into `dev`.
3. `dev` merges into `main` with a merge commit.
4. The tag `vX.Y.Z` is created on `main` after the merge.
5. `main` is merged back into `dev`.
6. A hotfix is cut from `main`, merged to `main`, tagged as a patch, and merged back into `dev`.

ADR: `docs/adr/v0.2.0/09-dev-integration-branch.md`.

## 5. Co-authorship

Exactly **one commit per branch** carries a `Co-authored-by` trailer (the heaviest commit of that branch).

The rule is **cross-credit**: the co-author is the other party, not the branch owner.

| Branch owner | Co-author on that branch |
|---|---|
| Y (`-Y` branches) | `CarlosGranados-devs <Josuegrana2s@gmail.com>` |
| C (`-C` branches) | `YonaZakkart <musicyonathan@gmail.com>` |

```text
Co-authored-by: CarlosGranados-devs <Josuegrana2s@gmail.com>
Co-authored-by: YonaZakkart <musicyonathan@gmail.com>
```

Developer identities:
- **Dev Y**: YonaZakkart `<musicyonathan@gmail.com>`
- **Dev C**: CarlosGranados-devs `<Josuegrana2s@gmail.com>`

AI agents are **not** listed as co-authors. Their emails are not tied to a GitHub user account
(DeepSeek is an organization, and a `noreply` placeholder never renders a co-author chip), so the
trailer adds noise without a visible credit. Agent attribution lives in `docs/history/<version>/`.

## 6. Versioning (SemVer)

| Change | Increment | Example |
|--------|-----------|---------|
| Minor fix, accessibility, tech debt | PATCH (`0.2.1`) | Fix XP overflow |
| New feature or module, backward-compatible | MINOR (`0.2.0`) | Add Sandbox mode |
| Incompatible change or stability milestone | MAJOR (`1.0.0`) | Full public release |

- Version lives in `package.json` and is exposed to the build via Vite `define`.
- Version is bumped **once** per release in `chore/release-X.Y.Z`.
- Feature branches name their target version but do not touch `package.json`.
- Planned milestones use even minor versions (`0.2`, `0.4`, `0.6`, `0.8`, `1.0`). The gaps are
  reserved for stabilization or hotfix releases.
- Tag `vX.Y.Z` is created on `main` **after** `dev` merges into `main`, by the release owner.

## 7. Documentation updates

After every branch:
- Update `docs/history/<version>/` with a file for the completed branch.
- Update `docs/roadmap/<version>/` status and the global `docs/roadmap/README.md` if needed.
- Create or update an ADR in `docs/adr/<version>/` if a new technical decision was made.
- Record any gotcha in `docs/gotchas/<version>/`.
- Link the GitHub issue and PR in the history file.

## 8. Definition of Done

A branch is done when:

1. `pnpm build` completes without errors.
2. `pnpm typecheck` passes with zero errors and zero `any`.
3. `pnpm biome check --write .` passes clean.
4. All acceptance criteria for the task are met and manually tested.
5. New user-visible strings exist in both `en` and `es` locales.
6. Documentation updated: task status, roadmap, ADR or gotcha if applicable.
7. Branch registered in `docs/history/<version>/` with issue and PR links.
8. Commits in English, with exactly one `Co-authored-by` per branch (on the heaviest commit).
9. Branch pushed and PR opened against `dev`. Do not merge without following the release rules.

## 9. Stop Points

Each phase ends with a review branch (`chore/<version>-review-phase-N`) that adds no functionality: it reviews code, fixes bugs, validates the manual regression, and updates documentation. The next phase does not start until the user validates this stop point.

Each MINOR/MAJOR version ends with `chore/release-X.Y.Z`, which bumps the version, updates the public
README and documentation, runs the final regression, and merges into `dev`. The version is published
when `dev` merges into `main` and the tag is created.

## 10. Issues and Labels

- One epic issue per version (`epic`, `version:vX.Y`, `type:feature`).
- Task issues are created when the version starts and link to their epic.
- Labels use the `type:`, `version:`, `area:`, and `priority:` prefixes.
- The PR body includes `Closes #N` when the branch completes the issue.
- Full taxonomy: `docs/process/issues-and-labels.md`.

## 11. Release Checklist

1. All checks pass on `dev`.
2. `package.json` bumped to `X.Y.Z` in the release branch.
3. Public README and `docs/` updated for the version.
4. Release PR merged into `dev`.
5. `dev` merged into `main` with a merge commit.
6. `vX.Y.Z` tag created on `main` and pushed.
7. GitHub Release published with notes.
8. `main` merged back into `dev`.
9. Next version roadmap marked `In Progress`.
