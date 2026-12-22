# ADR 0011: Authentication, Access, and Roles

## Status

Accepted

The capability list and workspace metadata permissions were later changed by [ADR 0019](./0019-admin-managed-app-and-workspace-catalog.md): `editWorkspaceMetadata` is replaced by `manageWorkspaces`, `manageApps` was added, and app and workspace catalog writes require those capabilities.

## Date

2026-12-20

## Scope

- `showcase`
- `local-backend`
- `authentication`
- `access-control`
- `authorization`

## Context

Showcase previously had no authentication or authorization model: any visitor could open every discovered app, workspace, and widget, and the widget menu offered every catalog widget.
The next backend design needed to let a user authenticate, resolve their group membership, and limit which apps, workspaces, and widgets they can see or use.
The discussion started with backend persistence for showcase tabs, apps, workspaces, widget state, and restoring the user's last location, then added a simulated OAuth login and group-based access restrictions, and the user asked to revisit the state-management decision in [ADR 0010](./0010-state-management-persistence-and-debugging.md) because authentication and access affect the whole shell and several feature areas.
The user confirmed these rules:
- Resources are allowed by default when no access rule matches.
- Locked resources remain visible but disabled, while hidden resources are omitted.
- Created apps are always visible to their owner.
- The backend computes effective access decisions rather than the client checking group names in components.
- The mock simulates a cookie-backed session where the mock backend holds token state and the client holds only an opaque session reference.
- Seeded tabs and workspaces are covered by access rules, not exempt from them.

Showcase then rendered the floating widget menu over every workspace and exposed add, edit, remove, drag, and resize interactions to every signed-in persona, and the user requested moving the widget menu button into its own workspace sidebar section together with an Edit workspace button, letting the Edit workspace button update workspace name, icon, and other metadata, mapping adding widgets and editing workspace metadata to a specific role, and making the workspace sidebar adjustable and collapsible with the workspace icon shown when collapsed.
The access rules require the backend to compute effective decisions and forbid hardcoded group checks in components, and the persistence decision in [ADR 0010](./0010-state-management-persistence-and-debugging.md) requires persisted user state to live in the local backend rather than `localStorage`.
The messaging decision in [ADR 0005](./0005-widget-contract-messaging-and-host-commands.md) also restricts app channel switching to `workspace-admin`.

## Decision

### Simulated OAuth and session

- Simulate OAuth with an Authorization Code and PKCE-shaped flow, and provide mock authorize, token, userinfo or session validation, introspection, and revocation or logout endpoints in the local backend from [ADR 0010](./0010-state-management-persistence-and-debugging.md).
- The mock authorize screen lets a user choose a persona and group membership so visible, locked, and hidden combinations can be tested.
- A route guard starts login when no valid session exists, an explicit `auth/callback` route exchanges the code and restores a validated same-origin return URL, and an HTTP interceptor attaches authorization and handles one refresh attempt before clearing the session.
- Keep access tokens private to the mock backend and `AuthService`, and never place access tokens or refresh tokens in `localStorage`, `sessionStorage`, signals, or exposed global state.
- Simulate a cookie-backed session with an opaque HttpOnly `showcase_mock_session` cookie so reloads can validate the session through the mock backend, and keep tokens in backend session state; a real implementation should use an HttpOnly session or refresh cookie.

### Group-based access

- Model group-based access with three levels: `visible`, `locked`, and `hidden`.
- Evaluate rules from app to workspace to widget, with effective access as the most restrictive result along the chain, default to `visible` when no rule matches, always grant owners visible access to their created apps, and cover seeded tabs and workspaces with the same rules as catalog app tabs and workspaces.
- Evaluate group membership into effective access decisions on the mock backend and later on the real backend, and have the client consume a map of effective decisions keyed by stable resource IDs without hardcoding group checks in pages, stores, or components.
- The client may display the user's groups, but group names do not drive UI logic.
- Apply access as follows:
  - Apps: hidden catalog cards are omitted, locked cards are disabled with a reason, and locked or hidden app routes are rejected.
  - Workspaces: hidden workspaces are omitted from the sidebar, locked workspaces are disabled, and an unavailable active workspace falls back safely.
  - Widget instances: hidden widgets are omitted and never fetch or seed state, and locked widgets render as disabled placeholders without loading the remote widget or its state.
  - Widget menu: include access state alongside metadata, filter out hidden widgets, and disable locked widgets so they cannot be added.
  - Server and mock backend: filter list and data responses and reject forbidden reads and writes, because UI filtering is a UX layer and never the security boundary.
  - Session and auth changes: reconcile open tabs and the active workspace against effective access, and clear user-scoped runtime state and `SharedStateService` entries on logout or revocation.
- Reconcile access in the shell, workspace page, workspace sidebar, app directory, widget menu, and widget grid through computed filtering and disabled states, and keep hidden widgets unmounted, unfetched, and unseeded.

### Roles and capabilities

- Add a workspace role and capability layer to the mock OAuth session, with each persona holding one of `workspace-admin`, `workspace-member`, or `workspace-viewer`.
- The backend maps roles to a `capabilities` object covering `manageWidgets`, `editWorkspaceMetadata`, and `switchAppChannel`, and only `workspace-admin` grants all three.
- The session response returns the role and computed capabilities alongside groups and effective access, and `OAuthApi` validates them before creating `AuthSession`.
- `AccessService` derives readonly `role`, `canManageWidgets`, `canEditWorkspaceMetadata`, and `canSwitchAppChannel` signals from the session, and components do not inspect role or group names.
- Treat workspace widget management as one role-gated capability: the `Widgets` sidebar button opens the floating widget menu only when `manageWidgets` is granted, and widget edit, remove, add, drag, and resize controls along with grid layout saves follow the same capability so roles without it receive a read-only workspace grid.
- Reject `PUT /api/me/workspace-widgets` without `manageWidgets` with HTTP `403`, and reject workspace metadata writes without `editWorkspaceMetadata` with HTTP `403`.
- Render the workspace sidebar `Actions` section at the top only when the signed-in role has at least one workspace management capability, and hide the section for roles without those capabilities.
- Grant `switchAppChannel` only to `workspace-admin`, expose it through `AccessService` and the session validation contract, and reject app channel writes without the capability with HTTP `403` per [ADR 0005](./0005-widget-contract-messaging-and-host-commands.md).
- Define `WorkspaceMetadata` editing, `WorkspaceEditorDialog`, and the sidebar UI in [ADR 0009](./0009-showcase-shell-and-workbench.md), and persist workspace metadata overrides and app channel selections through [ADR 0010](./0010-state-management-persistence-and-debugging.md).

### Authentication and access state ownership

- Keep the signals-and-services decision from [ADR 0010](./0010-state-management-persistence-and-debugging.md) and supplement it for authentication and access.
- `AuthService` is a showcase core singleton in `core/state/` that owns status, user, groups, role, capabilities, expiry, login, logout, refresh, and validation, with the token held in a private field.
- `AccessService` is a showcase core singleton that derives effective access lookups from the session and server-returned decisions.
- Views and feature stores derive allowed lists with `computed()` from `AccessService`; they do not copy permission booleans into long-lived state.
- `resource()` handles asynchronous session validation and entitlement loading, while login, logout, and refresh remain intent methods.
- Route guards, the callback route, and the HTTP interceptor remain imperative boundaries.
- Do not introduce NgRx Store, NgRx SignalStore, or a global application store for authentication or access.

## Alternatives considered

- **Skip OAuth and use a mock boolean flag** - rejected because it would not exercise redirects, callback validation, session expiry, refresh, or logout behaviour.
- **Use an implicit or password flow** - rejected because Authorization Code with PKCE is the appropriate SPA flow and keeps the mock close to a real OIDC provider.
- **Store tokens in `localStorage` or `sessionStorage`** - rejected because tokens are credentials and the state-management rules already forbid exposing them through browser storage or app state.
- **Re-run OAuth on every reload instead of simulating a session** - rejected because the user chose a simulated cookie-backed session that persists through reloads.
- **Evaluate group rules in components** - rejected because group names would spread across the UI and drift from backend enforcement.
- **Let the client compute effective access from raw rules** - rejected because the backend must be authoritative and can avoid sending rule details or hidden metadata.
- **Default deny for unlisted resources** - rejected by the user in favour of default allow so existing resources remain reachable without exhaustive rules.
- **Hide locked resources entirely** - rejected in favour of keeping them visible and disabled so users can see why a resource is unavailable.
- **Apply access only to catalog apps and widgets** - rejected because seeded tabs and workspaces would become an access bypass.
- **Supersede [ADR 0010](./0010-state-management-persistence-and-debugging.md) with NgRx or a global store** - rejected because authentication is a natural core service and access is derived state; a global store would add ceremony and encourage duplicated permission flags.
- **Rely on widget manifest and menu filtering for security** - rejected because Module Federation remotes are publicly fetchable; authorization must protect data and mutating APIs.
- **Check group or role names in components** - rejected because the access model requires backend-computed decisions and no hardcoded group checks in the UI.
- **Show disabled sidebar actions with a role hint for restricted roles** - rejected by the user, who wanted the `Actions` section visible only to users with the required group or role.
- **Allow non-admin layout edits while rejecting structural widget changes on the backend** - rejected because the backend does not hold seeded widget instances and cannot reliably distinguish a first layout save from forging added widgets; a read-only grid keeps the role boundary consistent.

## Consequences

### Positive

- The state-management model remains signals and services, with explicit auth and access ownership added to showcase core state, and the client consumes backend-computed access decisions without hardcoded group checks.
- Apps, workspaces, widget instances, and the widget menu all reflect visible, locked, and hidden access consistently, and hidden resources are never fetched, mounted, or seeded while backend enforcement protects data and mutating APIs.
- Session payloads include `role` and `capabilities`, and `AccessService` exposes readonly capability signals so role checks stay out of components.
- Non-admin personas do not see the `Actions` section and receive a read-only workspace grid, workspace metadata edits are gated by `editWorkspaceMetadata`, and channel switching is gated by `switchAppChannel`, with backend widget, metadata, and channel writes returning HTTP `403` when the capability is missing.
- Workspace names, icons, descriptions, and badges are customizable per user and survive reloads without editing seed constants, and workspace metadata changes update the sidebar and workspace dialogs immediately through computed merged workspaces.

### Negative

- Mock backend services need OAuth endpoints, personas, group fixtures, access rules, effective-decision responses, role capabilities, and filtered data endpoints.
- `WidgetMenu`, `WorkspacePage`, the workspace sidebar, app directory, shell, and widget grid need computed access filtering and disabled states.
- A token is never stored in client-visible app state, which makes the mock backend responsible for simulated session persistence.
- Existing seeded tabs and workspaces need rules, and the mock defaults must grant access when no rule exists.
- Logout, expiry, revocation, or persona changes must clear user-scoped caches and reconcile restored session references.
- `OAuthApi` must validate session role and capabilities before creating `AuthSession`, and sidebar collapse and width state still resets on page reload.

### Neutral

- The local backend persists OAuth sessions and authorization codes and computes effective access per persona, while the local backend documentation describes endpoints, personas, roles, and workspace metadata persistence.
- The workspace widget menu opens from the sidebar action section and closes from its header, the sidebar button, or workspace selection.

## References

- [auth-and-access.md](../../apps/showcase/docs/auth-and-access.md)
- [state-management.md](../../apps/showcase/docs/state-management.md)
- [apps-directory.md](../../apps/showcase/docs/apps-directory.md)
- [workspace-widgets.md](../../apps/showcase/docs/workspace-widgets.md)
- [local-backend.md](../../tools/local-backend/docs/local-backend.md)
- [app-channels.md](../../apps/showcase/docs/app-channels.md)
- `.agents/skills/state-management/SKILL.md`
- `apps/showcase/src/app/core/state/auth.service.ts`
- `apps/showcase/src/app/core/state/access.service.ts`
- `apps/showcase/src/app/shell/shell.ts`
- `apps/showcase/src/app/shell/utils/shell-routes.ts`
- `apps/showcase/src/app/features/workbench/workspace-page.ts`
- `apps/showcase/src/app/features/workbench/components/widget-menu/widget-menu.ts`
- `apps/showcase/src/app/features/workbench/components/workspace-grid/workspace-grid.ts`
- `apps/showcase/src/app/features/workbench/components/workspace-sidebar/workspace-sidebar.ts`
- `apps/showcase/src/app/features/workbench/components/workspace-editor-dialog/workspace-editor-dialog.ts`
- `apps/showcase/src/app/core/federation/widget-catalog.ts`
- `tools/local-backend/mock-oauth.mjs`
- `tools/local-backend/server.mjs`
- [ADR 0005: Widget Contract, Messaging, and Host Commands](./0005-widget-contract-messaging-and-host-commands.md)
- [ADR 0009: Showcase Shell and Workbench](./0009-showcase-shell-and-workbench.md)
- [ADR 0010: State Management, Persistence, and Debugging](./0010-state-management-persistence-and-debugging.md)
