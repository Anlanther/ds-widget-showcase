# ADR 0023: Tester Persona and Non-Admin Role Baseline

## Status

Accepted

## Date

2027-01-02

## Scope

- `local-backend`
- `authentication`
- `access-control`
- `showcase`
- `tests`
- `documentation`

## Context

[ADR 0016](./0016-single-admin-mock-identity-baseline.md) established a single `admin` persona with the `workspace-admin` role, the `showcase-admins` group, and the `team-core` fixture team.
Testing widget feature permissions requires signing in as a user without admin capabilities so role- and group-targeted allowlists and feature disablement can be verified end to end.
The platform supports registering roles in the backend capability registry and keeping showcase role contracts aligned.
The tester persona should belong to `team-core`, use a non-admin role, and carry a dedicated group so policies can target either its role or group without reusing admin identities.

## Decision

- Add a `tester` role with all platform capabilities set to false and no admin capabilities.
- Add a `tester` persona in `team-core` with role `tester`, group `showcase-testers`, and fixture team `team-core`.
- Keep showcase `USER_ROLES` and `USER_ROLE_LABELS` aligned with the backend role registry by adding the `tester` role and `Tester` label.
- Start seeded policies empty so the tester persona sees resources with default access and default feature permissions until an admin adds restrictions.
- Use the tester role and group in backend policy evaluation tests, widget feature enforcement tests, and admin access editor testing.

## Alternatives considered

- **Reuse the admin persona with restrictive groups** - rejected because admin role capabilities and group membership cannot exercise a true non-admin session.
- **Add a viewer or analyst persona without a distinct role** - rejected because the user requested a tester role and a role-targeted non-admin baseline.
- **Give the tester limited admin capabilities** - rejected because the role must not receive admin capabilities; feature permissions come from access policies instead.
- **Create a new team for the tester** - rejected because the tester belongs in `team-core` with the existing core fixture team.

## Consequences

- Two personas can sign in: `admin` and `tester`.
- Role validation accepts `workspace-admin` and `tester`, and policy editors offer both roles.
- Admin-only shell tabs and admin capabilities remain hidden and denied for the tester persona.
- The `tester` persona can persist per-user workspace layouts and widget state so feature permission tests exercise real persistence.
- Seeded access policies remain empty and therefore default-visible for both personas until an admin configures restrictions.
- This record supersedes ADR 0016.

## References

- [ADR 0007](./0007-state-persistence-auth-and-app-catalog.md)
- [ADR 0011](./0011-admin-only-shell-tabs-and-role-group-display.md)
- [ADR 0014](./0014-persisted-access-policies-and-app-seeds.md)
- [ADR 0016](./0016-single-admin-mock-identity-baseline.md)
- [ADR 0021](./0021-widget-feature-permissions-and-backend-state-enforcement.md)
- [access-rules.md](../../apps/showcase/docs/access-rules.md)
- [auth-and-access.md](../../apps/showcase/docs/auth-and-access.md)
- [local-backend.md](../../tools/local-backend/docs/local-backend.md)
- `tools/local-backend/auth/oauth/mock-identity.mjs`
- `apps/showcase/src/app/core/state/access.model.ts`
