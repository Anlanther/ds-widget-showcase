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
- There is no implicit admin bypass: `workspace-admin` can be targeted explicitly, and the policy editor warns when a rule restricts workspace admins.
- Admin management reads are unfiltered: `GET /api/access-policies` returns all policies, roles, groups, and app/workspace targets even when a resource is hidden for the admin session.
- A locked app or workspace stays visible but cannot be opened or activated.
- A read-only app or workspace stays usable with read-only behavior propagated to its widgets.
- A read-only widget renders with `readOnly: true` in its host inputs, an inert read-only content boundary, and a read-only frame indicator.
- A locked widget renders as a visible locked placeholder and its content is not mounted.
- Hidden apps, workspaces, and widgets are omitted from session reads.
- If every workspace of an app resolves hidden for a session, the app is omitted from the session catalog instead of synthesizing a default workspace.

## Personas and rules

[mock-identity.mjs](../../../tools/local-backend/auth/mock-identity.mjs) defines the sign-in personas, and [access-policy.mjs](../../../tools/local-backend/auth/access-policy.mjs) owns the seeded policies.

| Persona   | Role               | Groups                                          | Fixture teams                                                                                    |
| --------- | ------------------ | ----------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `admin`   | `workspace-admin`  | `showcase-admins`, `design-system`, `analytics` | Every workflow and widget project fixture team                                                   |
| `analyst` | `workspace-member` | `showcase-members`, `analytics`                 | Investment research, workflow automation, client reporting, risk management, analytics reporting |
| `viewer`  | `workspace-viewer` | `showcase-viewers`                              | None                                                                                             |

Seeded policies include:

- `builtin:console-lab` and the global `showcase-console` widget: `visibleTo` `workspace-admin`.
- `builtin:portfolio-desk`: hidden for `showcase-viewers`.
- `app:builtin:orders:orders`: locked for `showcase-viewers`.
- `app:builtin:research-workspace:research`: `readOnly` for `showcase-viewers`.
- `credit-ratings` and `portfolio-exposure` inside the research workspace: hidden for `showcase-viewers`.

Policies are admin-editable through the admin-only **Access** shell tab, the app and workspace access dialogs, and the admin-only `showcase-console` widget.

## Where decisions are applied

- `GET /api/apps` omits hidden apps and workspaces, omits apps with no visible workspaces, and returns locked and read-only resources for client decoration.
- The Apps Directory and My Apps views filter hidden apps and decorate locked cards as disabled and read-only cards as openable read-only.
- The shell rejects opening hidden or locked apps from cards, direct URLs, and `app.open` host commands; read-only apps open normally.
- The workspace sidebar renders hidden workspaces as absent, locked workspaces as disabled with a reason, and read-only workspaces with an indicator; locked workspaces are not mounted.
- The workspace grid omits hidden widgets, renders locked widgets as placeholders, and renders read-only widgets with an inert read-only content boundary and management disabled.
- The widget menu omits hidden widgets and disables locked or read-only entries with their reason; widget dialogs reject hidden and locked targets and open read-only targets in read-only mode.
- Shared composition reads filter hidden apps and workspaces; catalogue snapshots and search apply app, workspace, scoped widget, and global widget decisions. Publish validation rejects hidden, locked, and read-only references.
- Shell catalog cleanup preserves per-user state when resources disappear because of access filtering and prunes state only for actual catalog deletion.
- UI filtering, admin-only tabs, and capability-gated controls are a UX layer only; capability checks, policy writes, catalog validation, hidden filtering, and user-scoped sessions in the local backend remain the write boundary.

## Related code

- [access-policy.mjs](../../../tools/local-backend/auth/access-policy.mjs) and [access-policy-routes.mjs](../../../tools/local-backend/auth/access-policy-routes.mjs) - policy schema, seed, normalization, evaluation, admin endpoints, and cascade cleanup.
- [access.service.ts](../src/app/core/state/access.service.ts), [access.model.ts](../src/app/core/state/access.model.ts), [access-policy.store.ts](../src/app/core/state/access-policy.store.ts), and [access-policy-api.ts](../src/app/core/backend/access-policy-api.ts) - decision accessors, `combineAccess()`, four levels, client admin store, and API validation.
- [access-editor-dialog.ts](../src/app/features/access/components/access-editor-dialog/access-editor-dialog.ts) and [access-page.ts](../src/app/features/access/access-page.ts) - admin policy editor and guaranteed unfiltered Access page.
- [app-access.ts](../src/app/features/apps/state/app-access.ts) and [my-apps.ts](../src/app/features/apps/my-apps.ts) - locked and read-only card decoration and hidden-app filtering.
- [auth-and-access.md](./auth-and-access.md), [local-backend.md](../../../tools/local-backend/docs/local-backend.md), and [compositions.md](./compositions.md) - sessions and capabilities, endpoints and catalogue filtering, and composition authoring access.
