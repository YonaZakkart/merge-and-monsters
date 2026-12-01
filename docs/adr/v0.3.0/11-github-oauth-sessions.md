# 11 — GitHub OAuth with Server-Side Sessions

**Date**: 2026-12-01
**Status**: Accepted
**Version**: 0.3.0
**Area**: auth, security

---

## Context

v0.1.0 accepts a Personal Access Token in `sessionStorage` and calls GitHub directly from the
browser. This limits anonymous users to 60 requests per hour, makes private repositories awkward, and
puts the token in a place where any script on the page can read it.

v0.3.0 introduces a server, so authentication can move server-side.

---

## Decision

Use a GitHub **OAuth App** with the authorization code flow:

- `GET /api/auth/login` creates a single-use `state` cookie and redirects to GitHub.
- `GET /api/auth/callback` validates `state`, exchanges the code for a token, encrypts the token with
  AES-256-GCM, and stores it on the user record.
- The server creates a database session and sets an `HttpOnly`, `SameSite=Lax`, `Secure` cookie.
- The browser never receives the GitHub token.
- Logout deletes the session and optionally revokes the token.
- PAT entry remains available only as a sandbox/offline fallback, never persisted to `localStorage`.

---

## Rationale

- OAuth raises the limit to 5,000 requests per hour per user.
- Private repositories work without asking for a long-lived token.
- Server-side storage removes the token from the browser attack surface.
- The server already exists for caching and persistence.
- A GitHub OAuth App is simpler than a GitHub App for this use case.

---

## Alternatives Considered

- **Keep PATs in `sessionStorage`.** Simple, but insecure and rate-limited. Rejected as the primary
  flow.
- **GitHub Device Flow.** Good for CLIs, awkward for a browser game with a server. Rejected.
- **GitHub App with installation tokens.** More granular permissions but heavier onboarding for a
  personal game. Rejected for v0.3; may be revisited for organizations.
- **Third-party auth provider.** Adds a dependency and does not solve GitHub API access directly.

---

## Consequences

- The server stores encrypted tokens and must protect `TOKEN_ENCRYPTION_KEY`.
- OAuth callback URLs must be registered for localhost and production.
- Session expiry, rotation, and logout must be implemented and tested.
- CSRF protection relies on `state`, `SameSite`, and origin checks.
- The client connect flow changes from a token field to a login button.

---

## References

- `docs/architecture/11-backend-auth-persistence.md`
- `docs/architecture/12-deployment.md`
- `docs/roadmap/v0.3.0/README.md`
