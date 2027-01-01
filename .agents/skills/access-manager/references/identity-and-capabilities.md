# Identity and Capabilities

Use this reference when changing personas, groups, teams, roles, capabilities, session claims or admin-only surfaces.

## Backend identity

`tools/local-backend/auth/oauth/mock-identity.mjs` defines:

- `WORKSPACE_ROLE_CAPABILITIES`: map of role to capability flags
- `WORKSPACE_ROLES`: roles derived from the capability registry
- `MOCK_PERSONAS`: persona records with `id`, `name`, `email`, `description`, `groups`, `teams` and `role`
- `capabilitiesForRole(role)`: returns the role capabilities or all-false defaults for unknown roles

Capabilities currently are `manageWidgets`, `manageWorkspaces`, `manageApps`, `manageAccess` and `switchAppChannel`.
The current baseline has an `admin` persona with the `workspace-admin` role, group `showcase-admins`, and team `team-core`, plus a `tester` persona with role `tester` (no capabilities), group `showcase-testers`, and team `team-core`, with empty seeded access policies.

## Session contract

`AuthSession` carries:

- `user` profile
- singular `role`
- `groups`
- `teams`
- `capabilities`
- `access`
- `expiresAt`

Client validation must reject malformed session responses before creating session state.
`AccessService` exposes role, admin status, capabilities and effective access accessors derived from the session; components consume those accessors instead of checking role or group names.

## Role and policy alignment

- Policy role selectors are validated against backend `WORKSPACE_ROLES`.
- Showcase `USER_ROLES` and `USER_ROLE_LABELS` are a separate contract and must match backend roles.
- Unknown roles receive all-false capabilities.
- Invalid role selectors in policies are dropped on normalization; update policies whenever roles change.
- A role rename or removal can break existing policies and UI role labels; migrate all selectors and tests together.
- Groups are arbitrary fixture strings and can target people without creating new roles, but they do not grant capabilities or bypass the need for a valid base role.

## Admin-only surfaces

`AccessService.isWorkspaceAdmin()` gates the admin-only Access and Lifecycle tabs and route redirects.
The user menu shows the signed-in role and groups as read-only chips.
Do not add role-name checks in widgets or feature components; use capabilities or backend access decisions.

## GAPs

Widget feature CRUD permissions are implemented through widget policy `features`, host feature inputs, and backend gated widget-state enforcement.
Other cross-domain action-level RBAC, live role switcher, role banner, denied-action event, and persistent cross-role audit log remain GAPs.
Raise those remaining requirements as GAPs with options and owners instead of encoding ad hoc role checks.

## Adding a role

When a new role is justified, update in one change:

1. Backend `WORKSPACE_ROLE_CAPABILITIES` and derived `WORKSPACE_ROLES`.
2. Persona records using the role.
3. Showcase `USER_ROLES` and `USER_ROLE_LABELS`.
4. Session validation, access policy validation and role-targeted policies.
5. Admin-only tab and route behavior.
6. Tests for capabilities, admin visibility, policy decisions and session responses.
7. Docs: `auth-and-access.md`, `access-rules.md` and local backend docs.

Reset local backend state after changing identity fixtures or role records.
