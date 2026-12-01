# T13 — Release 0.1.0

**Branch**: `chore/release-0.1.0`
**Owner**: Y (reassigned from C)
**Status**: Completed
**Version**: 0.1.0

---

## Objective

Close version 0.1.0: confirm `package.json` at `0.1.0`, update the public README, run the final
regression, and leave the release ready. No new features.

This is the final stop point. The release owner merges the PR and creates the tag `v0.1.0` after the
merge.

---

## Scope

- `package.json` version field set to `0.1.0`
- `README.md` updated with screenshots, full setup instructions, and play guide
- Final regression run on the full verification suite
- `docs/INDEX.md` updated with final state
- `docs/history/v0.1.0/` all entries updated to `Merged` status

---

## Checklist

- [x] `package.json` `version` field set to `"0.1.0"`
- [x] `pnpm build` passes
- [x] `pnpm typecheck` passes
- [x] `pnpm biome check --write .` passes
- [x] `pnpm test` passes
- [x] `README.md` has: project description, setup steps, sandbox instructions, controls, deploy instructions
- [x] `docs/INDEX.md` changelog updated
- [x] All `docs/history/v0.1.0/` branch records show correct final status
- [x] Branch pushed and PR opened
- [x] Tag `v0.1.0` created after the merge

---

## Verification

| Check | Result |
|-------|--------|
| `package.json` version | `0.1.0` |
| `pnpm typecheck` | Pass, zero errors |
| `pnpm biome check .` | Pass, 39 files |
| `pnpm test` | Pass, 121 tests, 13 files |
| `pnpm build` | Pass, static bundle in `dist/` |
| Screenshots | Connect dialog, sandbox gameplay, and mobile layout captured in `docs/screenshots/` |

---

## Acceptance Criteria

1. `package.json` version is `"0.1.0"`.
2. `README.md` can be followed by a new user to run the app locally in under 5 minutes.
3. All automated checks pass.
4. No features added in this branch.

---

## References

- `docs/roadmap/v0.1.0/README.md` — release stop point
- `.kiro/steering/conventions.md` — versioning rules
