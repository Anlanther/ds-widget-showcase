# ADR 0019: Simulate OAuth and Group-Based Access

## Status

Accepted

Backend persistence follow-up decided by [ADR 0020](./0020-persist-showcase-state-in-backend.md).
Workspace role capabilities and role-gated workspace management added by [ADR 0022](./0022-role-gate-workspace-management-and-persist-workspace-metadata.md).

## Date

2026-12-19

## Scope

- `showcase`
- OAuth authentication and session handling
- Group-based access control
- Mock backend services
- State management

## Context

Showcase currently has no authentication or authorization model.
Any visitor can open every discovered app, workspace, and widget, and the widget menu offers every catalog widget.
The next backend design needs to let a user authenticate, resolve their group membership, and limit which apps, workspaces, and widgets they can see or use.

The discussion started with backend persistence for showcase tabs, apps, workspaces, widget state, and restoring the user's last location, then added a simulated OAuth login and group-based access restrictions.
The user also asked to revisit the state-management decision in [ADR 0010](./0010-state-management-with-signals-and-services.md) because authentication and access affect the whole shell and several feature areas.

The user confirmed these rules:

- Resources are allowed by default when no access rule matches.
- Locked resources remain visible but disabled, while hidden resources are omitted.
- Created apps are always visible to their owner.
- The backend computes effective access decisions rather than the client checking group names in components.
- The mock simulates a cookie-backed session where the mock backend holds token state and the client holds only an opaque session reference.
- Seeded tabs and workspaces are covered by access rules, not exempt from them.

The session-persistence and workspace-state details from the first part of the discussion remain a follow-up decision.

## Decision

Simulate OAuth with an Authorization Code and PKCE-shaped flow.
Provide mock authorize, token, userinfo or session validation, introspection, and revocation or logout endpoints.
The mock authorize screen lets a user choose a persona and group membership so visible, locked, and hidden combinations can be tested.
A route guard starts login when no valid session exists, and an explicit `auth/callback` route exchanges the code and restores a validated same-origin return URL.
An HTTP interceptor attaches authorization and handles one refresh attempt before clearing the session.

Keep access tokens private to the mock backend and the `AuthService`.
Never place access tokens or refresh tokens in `localStorage`, `sessionStorage`, signals, or exposed global state.
Simulate a cookie-backed session with an opaque session reference on the client so reloads can validate the session through the mock backend.
A real implementation should use an HttpOnly session or refresh cookie.

Model group-based access with three levels: `visible`, `locked`, and `hidden`.
Evaluate rules from app to workspace to widget, with effective access as the most restrictive result along the chain.
Default to `visible` when no rule matches, and always grant owners visible access to their created apps.
Cover seeded tabs and workspaces with the same rules as catalog app tabs and workspaces.

Evaluate group membership into effective access decisions on the mock backend and later on the real backend.
The client consumes a map of effective decisions keyed by stable resource IDs and does not hardcode group checks in pages, stores, or components.
The client may display the user's groups, but group names do not drive UI logic.

Apply access as follows:

- Apps: hidden catalog cards are omitted, locked cards are disabled with a reason, and locked or hidden app routes are rejected.
- Workspaces: hidden workspaces are omitted from the sidebar, locked workspaces are disabled, and an unavailable active workspace falls back safely.
- Widget instances: hidden widgets are omitted and never fetch or seed state; locked widgets render as disabled placeholders without loading the remote widget or its state.
- Widget menu: include access state alongside metadata; filter out hidden widgets and disable locked widgets so they cannot be added.
- Server and mock backend: filter list and data responses and reject forbidden reads and writes. UI filtering is a UX layer and never the security boundary.
- Session and auth changes: reconcile open tabs and active workspace against effective access, and clear user-scoped runtime state and `SharedStateService` entries on logout or revocation.

Keep the signals-and-services decision from [ADR 0010](./0010-state-management-with-signals-and-services.md) and supplement it for authentication and access:

- `AuthService` is a showcase core singleton in `core/state/` that owns status, user, groups, expiry, login, logout, refresh, and validation, with the token held in a private field.
- `AccessService` is a showcase core singleton that derives effective access lookups from the session and server-returned decisions.
- Views and feature stores derive allowed lists with `computed()` from `AccessService`; they do not copy permission booleans into long-lived state.
- `resource()` handles asynchronous session validation and entitlement loading, while login, logout, and refresh remain intent methods.
- Route guards, the callback route, and the HTTP interceptor remain imperative boundaries.
- Do not introduce NgRx Store, NgRx SignalStore, or a global application store for authentication or access.

## Alternatives considered

- **Skip OAuth and use a mock boolean flag** - rejected because it would not exercise redirects, callback validation, session expiry, refresh, or logout behavior.
- **Use an implicit or password flow** - rejected because Authorization Code with PKCE is the appropriate SPA flow and keeps the mock close to a real OIDC provider.
- **Store tokens in `localStorage` or `sessionStorage`** - rejected because tokens are credentials and the state-management rules already forbid exposing them through browser storage or app state.
- **Re-run OAuth on every reload instead of simulating a session** - rejected because the user chose a simulated cookie-backed session that persists through reloads.
- **Evaluate group rules in components** - rejected because group names would spread across the UI and drift from backend enforcement.
- **Let the client compute effective access from raw rules** - rejected because the backend must be authoritative and can avoid sending rule details or hidden metadata.
- **Default deny for unlisted resources** - rejected by the user in favor of default allow so existing resources remain reachable without exhaustive rules.
- **Hide locked resources entirely** - rejected in favor of keeping them visible and disabled so users can see why a resource is unavailable.
- **Apply access only to catalog apps and widgets** - rejected because seeded tabs and workspaces would become an access bypass.
- **Supersede ADR 0010 with NgRx or a global store** - rejected because authentication is a natural core service and access is derived state; a global store would add ceremony and encourage duplicated permission flags.
- **Rely on widget manifest and menu filtering for security** - rejected because Module Federation remotes are publicly fetchable; authorization must protect data and mutating APIs.

## Consequences

- The state-management model remains signals and services, with explicit auth and access ownership added to showcase core state.
- Mock backend services need OAuth endpoints, personas, group fixtures, access rules, effective-decision responses, and filtered data endpoints.
- `WidgetMenu`, `WorkspacePage`, the workspace sidebar, app directory, shell, and widget grid need computed access filtering and disabled states.
- Hidden widgets must not be mounted, fetched, or seeded into `SharedStateService`.
- A token is never stored in client-visible app state, which makes the mock backend responsible for simulated session persistence.
- Existing seeded tabs and workspaces need rules, and the mock defaults must grant access when no rule exists.
- Logout, expiry, revocation, or persona changes must clear user-scoped caches and reconcile restored session references.
- The backend persistence model for shell sessions, workspaces, widget instances, and widget state should be recorded separately once its remaining details are settled.

## References

- [ADR 0010: State Management with Signals and Services](./0010-state-management-with-signals-and-services.md)
- [ADR 0018: Open Apps as Route-Addressable Tabs](./0018-open-apps-as-route-addressable-tabs.md)
- [state-management.md](../../apps/showcase/docs/state-management.md)
- [apps-directory.md](../../apps/showcase/docs/apps-directory.md)
- [workspace-widgets.md](../../apps/showcase/docs/workspace-widgets.md)
- `apps/showcase/src/app/shell/shell.ts`
- `apps/showcase/src/app/shell/utils/shell-routes.ts`
- `apps/showcase/src/app/features/workbench/workspace-page.ts`
- `apps/showcase/src/app/features/workbench/components/widget-menu/widget-menu.ts`
- `apps/showcase/src/app/features/workbench/components/workspace-grid/workspace-grid.ts`
- `apps/showcase/src/app/core/federation/widget-catalog.ts`
- `.agents/skills/state-management/SKILL.md`
- Thread "Backend mock services and state management"
- Thread "Simulate OAuth and group-based access"
