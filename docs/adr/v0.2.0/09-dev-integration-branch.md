# 09 — Dev Integration Branch and Version Releases

**Date**: 2026-12-01
**Status**: Accepted
**Version**: 0.2.0
**Area**: tooling

---

## Context

Until v0.1.0, every branch was cut from `main` and merged back into `main`. That worked for a small
prototype where each merge was shippable. From v0.2 onward the work is larger, spans weeks, and
includes architectural migrations that cannot land on `main` in a broken state.

The team wants a stable `main` that always reflects a released version, while daily work integrates
in a branch that may be temporarily unstable.

---

## Decision

Adopt a long-lived `dev` integration branch:

- `main` holds released versions only.
- `dev` is the integration branch for the next version.
- Work branches are cut from `dev` and open PRs against `dev`.
- A version closes with `chore/release-X.Y.Z` from `dev`.
- The release merges into `dev`, then `dev` merges into `main` with a merge commit.
- The tag `vX.Y.Z` is created on `main` after the merge.
- `main` is merged back into `dev` so both share the release commit.
- Hotfixes are cut from `main`, merged to `main`, tagged as patches, and merged back into `dev`.

Both branches must be protected: no direct pushes, PR required, required checks.

---

## Rationale

- `main` stays deployable and matches the latest release.
- `dev` absorbs multi-branch integration without exposing users to half-finished work.
- The release flow is explicit and auditable.
- Hotfixes keep a clean path without rebasing released history.

---

## Alternatives Considered

- **Continue branching from `main`.** Simple, but large migrations would land directly on the stable
  branch or require long-lived feature branches.
- **GitFlow with `develop` and `release/*`.** Similar, but more branches than this team needs.
- **Trunk-based development with feature flags.** Strong for continuous deployment, but the game
  has no per-feature flag infrastructure and the release cadence is version-based.

---

## Consequences

- CI runs on PRs to `dev` and on `dev` itself.
- `main` deployments happen only after a release merge.
- Contributors must retarget PRs from `main` to `dev`.
- Documentation must state the new flow in `conventions.md` and `agents.md`.
- The branch protection rules must be configured on GitHub.

---

## References

- `docs/roadmap/README.md`
- `.kiro/steering/conventions.md`
- `.kiro/steering/agents.md`
