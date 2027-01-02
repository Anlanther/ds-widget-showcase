# Access Rules and Effective Decisions

The local backend computes effective access decisions for every app, workspace, and widget in a session, and the client consumes them without checking role or group names.
OAuth, sessions, roles, and capability enforcement are documented in [auth-and-access.md](./auth-and-access.md), app cards and access filtering in [apps-directory.md](./apps-directory.md), and the accepted model in [ADR 0014](../../../docs/adr/0014-persisted-access-policies-and-app-seeds.md).

## Decision model

- Access levels are `visible`, `readOnly`, `locked`, and `hidden`, ordered `visible` < `readOnly` < `locked` < `hidden`.
- `combineAccess()` keeps the most restrictive decision along the chain: app, workspace, workspace-scoped widget, and global widget.
- Policies are persisted in backend state at `state.accessPolicies` as `{ schemaVersion, seeded, revision, policies }` and are evaluated on every session validation.
- A policy targets one resource:
    - app by app ID,
    - workspace by app ID and workspace key,
    - widget by widget type with an optional app ID and workspace key; an unscoped widget policy is global.
- A policy matches both roles and groups:
    - `visibleTo` is an optional allowlist; a subject matching no selected role or group resolves `hidden`,
    - `rules` list `readOnly`, `locked`, or `hidden` restrictions by roles and groups with an optional reason,
    - omitted policies default to `visible`; hidden wins over locked, which wins over read-only.
- Widget resource policies may also declare a `features` map keyed by feature key with `enabled` and optional `create`, `read`, `update`, and `delete` role and group allowlists.
- Feature entries default to enabled with all actions allowed when omitted; `enabled: false` hides the feature and denies every action; action allowlists match roles and groups; `read` is required for any write action.
- Widget feature decisions combine scoped and global widget policies with the most restrictive result and combine with app, workspace, and widget access levels, so `readOnly` blocks writes and locked or hidden placements block the feature.
- There is no implicit admin bypass: `workspace-admin` can be targeted explicitly, and the policy editor warns when a rule restricts workspace admins.
- Admin management reads are unfiltered: `GET /api/access-policies` returns all policies, roles, groups, and app/workspace targets even when a resource is hidden for the admin session.
- A locked app or workspace stays visible but cannot be opened or activated.
- A read-only app or workspace stays usable with read-only behavior propagated to its widgets.
- A read-only widget renders with `readOnly: true` in its host inputs, an inert read-only content boundary, component feature write actions disabled, and a read-only frame indicator.
- Effective widget feature access is passed to widgets in `WidgetHostInputs.features` for workspace and dialog placements.
- The backend gates registered widget-state slices by feature and action: `GET /api/me/widget-state` omits slices when the feature is disabled or read is denied, and `PUT /api/me/widget-state` rejects denied create, update, and delete changes with `403`.
- A locked widget renders as a visible locked placeholder and its content is not mounted.
- Hidden apps, workspaces, and widgets are omitted from session reads.
- If every workspace of an app resolves hidden for a session, the app is omitted from the session catalog instead of synthesizing a default workspace.

## Personas and rules

[mock-identity.mjs](../../../tools/local-backend/auth/oauth/mock-identity.mjs) defines the sign-in personas, and [access-policy.mjs](../../../tools/local-backend/auth/access-policy/state.mjs) owns the seeded policies.

| Persona  | Role              | Groups             | Fixture teams |
| -------- | ----------------- | ------------------ | ------------- |
| `admin`  | `workspace-admin` | `showcase-admins`  | `team-core`   |
| `tester` | `tester`          | `showcase-testers` | `team-core`   |

The seeded policy state starts with no policies, so both personas have default access to `core-dashboard` and future apps and workspaces.
The `tester` role grants no platform capabilities and exists to verify restricted and disabled widget features and access policies.
Additional personas, teams, roles, and seeded restrictions are added as future workflows are defined.

Policies are admin-editable through the app card and edit app dialog access controls, the workspace access dialog, and the admin-only `showcase-console` widget.

## Where decisions are applied

- `GET /api/apps` omits hidden apps and workspaces, omits apps with no visible workspaces, and returns locked and read-only resources for client decoration.
- The Apps Directory and My Apps views filter hidden apps and decorate locked cards as disabled and read-only cards as openable read-only.
- The shell rejects opening hidden or locked apps from cards, direct URLs, and `app.open` host commands; read-only apps open normally.
- The workspace sidebar renders hidden workspaces as absent, locked workspaces as disabled with a reason, and read-only workspaces with an indicator; locked workspaces are not mounted.
- The workspace grid omits hidden widgets, renders locked widgets as placeholders, renders read-only widgets with an inert read-only content boundary and management disabled, and passes resolved widget feature access to placements and dialogs.
- Widget feature access decisions are exposed through `AccessService.widgetFeatureAccess()`, and the admin access editor edits widget-scoped policies and feature permission matrices.
- Per-user workspace layout writes at `/api/me/workspace-widgets` require an authenticated session so non-admin users can persist their placements and backend feature enforcement can resolve widget types.
- The widget menu omits hidden widgets and disables locked or read-only entries with their reason; widget dialogs reject hidden and locked targets and open read-only targets in read-only mode.
- Catalogue snapshots apply app, workspace, scoped widget, and global widget decisions.
- Shell catalog cleanup preserves per-user state when resources disappear because of access filtering and prunes state only for actual catalog deletion.
- UI filtering, admin-only tabs, and capability-gated controls are a UX layer only; capability checks, policy writes, catalog validation, hidden filtering, and user-scoped sessions in the local backend remain the write boundary.

## Related code

- [access-policy.mjs](../../../tools/local-backend/auth/access-policy/state.mjs) and [access-policy-routes.mjs](../../../tools/local-backend/auth/access-policy/routes.mjs) - policy schema, seed, normalization, evaluation, admin endpoints, and cascade cleanup.
- [access.service.ts](../src/app/core/state/access.service.ts), [access.model.ts](../src/app/core/state/access.model.ts), [access-policy.store.ts](../src/app/core/state/access-policy.store.ts), and [access-policy-api.ts](../src/app/core/backend/access-policy-api.ts) - decision accessors, `combineAccess()`, four levels, client admin store, and API validation.
- [access-editor-dialog.ts](../src/app/features/access/components/access-editor-dialog/access-editor-dialog.ts) - admin policy editor opened from the app card access action and the workspace sidebar access action, with widget scope and feature permission editing.
- [widget-features.mjs](../../../tools/local-backend/features/widget-features.mjs) - backend registry of feature-gated widget-state slices, read filtering, and write validation.
- [app-access.ts](../src/app/features/apps/state/app-access.ts) and [my-apps.ts](../src/app/features/apps/my-apps.ts) - locked and read-only card decoration and hidden-app filtering.
- [auth-and-access.md](./auth-and-access.md) and [local-backend.md](../../../tools/local-backend/docs/local-backend.md) - sessions and capabilities, endpoints, and catalogue filtering.
