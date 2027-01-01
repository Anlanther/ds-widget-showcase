# ADR 0016: Single-Admin Mock Identity Baseline

## Status

Superseded by [ADR 0023](./0023-tester-persona-and-non-admin-role-baseline.md)

## Date

2026-12-31

## Scope

- `local-backend`
- `authentication`
- `access-control`
- `showcase`
- `tests`
- `documentation`

## Context

The mock personas, workspace roles, groups, fixture teams, and seeded access policies were introduced early in the project while several demo apps and workflows existed.
They encoded viewer and member restrictions, legacy group names, and seeded policies targeting apps that have since been removed.
The project now keeps only the `core-dashboard` app and is preparing for future workflows, personas, teams, and roles.
Carrying the legacy identities and restrictions forward would make every future persona inherit unclear vocabulary and dead resource references.

## Decision

- Keep one `workspace-admin` role with full `manageWidgets`, `manageWorkspaces`, `manageApps`, `manageAccess`, and `switchAppChannel` capabilities.
- Keep one `admin` persona with the `workspace-admin` role, the `showcase-admins` group, and the `team-core` fixture team for the core project.
- Derive the backend `USER_ROLES` list from the role capability registry, return all-false capabilities for unknown roles, and keep the showcase `USER_ROLES` and `USER_ROLE_LABELS` contracts aligned with `workspace-admin`.
- Start the seeded access policy state with no policies so the admin persona has full access to `core-dashboard` and future apps and workspaces.
- Keep the persisted access policy model, admin API, policy editor, and session capability checks so future personas, teams, roles, and restrictions can be added without changing the enforcement contract.
- Remove the `analyst` and `viewer` personas, legacy workflow groups and fixture teams, and the seeded viewer and deleted-app restrictions.
- Update auth, access, backend, and widget documentation, and remove shell and widget E2E assertions that depended on removed non-admin personas or deleted apps.

## Alternatives considered

- **Keep `analyst` and `viewer` as placeholder personas** - rejected because their groups, roles, teams, and restrictions describe deleted workflows and would confuse future identity design.
- **Keep the seeded viewer restrictions** - rejected because they target removed apps and a persona that no longer exists.
- **Keep every project fixture team on the admin persona** - rejected because future teams are added alongside the workflows that need them; only `team-core` is needed for the current core project.
- **Add an implicit admin bypass to policy evaluation** - rejected because policies remain explicit and the empty seed already grants full access; keeping evaluation uniform avoids a second authorization rule.
- **Remove the access policy system until new personas exist** - rejected because the persisted policy model, admin editing surfaces, and enforcement are needed for the next workflows.

## Consequences

- Only the `admin` persona can sign in, with full workspace capabilities and no seeded access restrictions.
- Role validation accepts only `workspace-admin`, and normalized policies referencing other roles are dropped.
- Reset local backend state after adopting this change so persisted legacy policies and user state from removed personas are cleared.
- Future personas, teams, roles, and restrictions are added by extending `mock-identity.mjs`, the role capability registry, and the access policy seed together.

## References

- [ADR 0007](./0007-state-persistence-auth-and-app-catalog.md)
- [ADR 0011](./0011-admin-only-shell-tabs-and-role-group-display.md)
- [ADR 0014](./0014-persisted-access-policies-and-app-seeds.md)
- [auth-and-access.md](../../apps/showcase/docs/auth-and-access.md)
- [access-rules.md](../../apps/showcase/docs/access-rules.md)
- [local-backend.md](../../tools/local-backend/docs/local-backend.md)
- [recipes.md](../../tools/local-backend/docs/recipes.md)
- `tools/local-backend/auth/oauth/mock-identity.mjs`
- `tools/local-backend/auth/access-policy/state.mjs`
- `apps/showcase/src/app/core/state/access.model.ts`
