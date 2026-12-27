# ADR 0007: State Management, Persistence, Auth, and App Catalog

## Status

Accepted

## Scope

- `showcase`
- `widget`
- `shared-state`
- `local-backend`
- `testing-utils`
- `authentication`
- `access-control`
- `apps`
- `workspaces`

## Context

State spans component-local signals, route-scoped feature stores, core singletons, shared host-remotes state, and persisted backend records.
NgRx and global stores were rejected in favor of signals and services, while the user rejected all `localStorage` application state in favor of a local backend.
Widgets need generic persisted state without new endpoints, widgets need isolated per-placement local state, and showcase needs realistic mock seeds.
Access control must be backend-authoritative with groups, roles, and capabilities, and apps and workspaces are shared resources that admins manage.

## Decision

### Signals, services, and state ownership

- Use Angular signals, `computed()`, `linkedSignal()`, and `resource()` with services instead of NgRx Store or SignalStore, and do not add a global application store without a specific documented cross-domain requirement.
- Keep transient view state in the component, sibling-shared state in a feature service, app-wide state in a core service, and route-lifetime state in a route-scoped provider; share host-remote state only through typed contracts or shared singletons in `@shared-state/shared-state`.
- Use `resource()` for async loading, error, and retry state, `linkedSignal()` for local state resetting on host changes, `computed()` rather than `effect()` for derived state, and `state/` rather than `store/` for feature state folders.
- Standardize these rules in the `state-management` skill and Angular instructions.

### Widget-local state and generic persistence

- Give complex widget-local state a component-provided store at `src/app/state/<name>.store.ts`, listed in the widget `providers` so each placement gets an isolated instance destroyed with the component; keep simple widgets on component-local signals.
- Have the store own signals, resources, and stateful controllers, expose readonly signals and intent methods, and keep host inputs, channel adaptation, templates, and imperative AG Grid bindings in the component or a companion binding service; the host owns frame chrome and frame actions.
- Pass host identity signals and `onAction` to the store, prefix `debugName` values with the store name, and keep pure helpers alongside the store.
- Persist widget-owned state per signed-in user in the local backend under `users[userId].widgetState` via `GET`/`PUT /api/me/widget-state`, keyed by `widgetStateKey({ appId, workspaceId, widgetId, key })` with `encodeURIComponent` segments joined by `:`.
- Enforce a generic `{ schemaVersion: number, state: object }` envelope with backend validation of key length, finite version, object state, per-entry and total payload size; never validate widget-specific fields in the backend, and allow any authenticated user to read and write their own widget state.
- Keep widget state types, defaults, schema versions, parsers, migrations, and keys inside each widget remote.
- Provide `WidgetStateService` in `@shared-state/shared-state` as the shared singleton owning the snapshot map, host hydrate/connect bridge, `stateFor()`, `selectState()`, `update()`, `removeState()`, `removeWidgetStates()`, `snapshotsForWidget()`, save-error reporting, and logout reset.
- Provide `PersistedWidgetState<TState>` resolving persisted state first, parsing with the saved schema version, falling back to a widget-provided fallback, and writing envelopes through `WidgetStateService`; persisted state takes precedence over host seed, which takes precedence over widget default, and explicitly saved empty state stays authoritative.
- Provide `WidgetStateStore` and `WidgetStatePersistence` in showcase to load state after design system preferences and before workspace widgets mount, debounce serialized writes, expose load and save errors, prune all state for a widget placement on removal, and reset on logout.
- Keep `SharedStateService` as non-persisted host seed state, and keep grid state in `@widget-kit/grid` using `gridStateKey` delegating to `widgetStateKey`; migrate legacy `gridState` entries into `widgetState`.
- Keep standalone previews usable without a host persistence handler, with session-only state.
- Treat host-owned widget dialog instances as transient route-scoped state: use synthetic `dialog:<uuid>` identities, remember resized dimensions for the shell session only, clear `SharedStateService` state and prune persisted widget-state slices after target component destruction on close, and close dialogs when the active app tab or workspace changes; see [ADR 0012](./0012-widget-dialogs.md).

### Mock state seeding and local backend

- Create `@testing-utils/testing-utils` with one opaque mock data file per widget under `libs/testing-utils/src/lib/mock-data/`, keyed by preset names, and export `resolveWidgetMockState(type, preset)` with a `default` fallback and `createMockWidgetStates(tabs)`.
- Register every widget mock map in `WIDGET_MOCK_STATES`, keep `createMockWidgetStates()` available for hosts and tests that supply explicit seed tabs, and do not seed widget state from `AppShell`; workspace widget entries select fixtures with an optional `preset` when a caller supplies seeds, and seed nothing when no fixture matches.
- Run `tools/local-backend` as a local Node HTTP backend on port `4400` serving `/api`, persisting state to `tmp/local-backend/state.json` (overridable with `LOCAL_BACKEND_STATE_FILE`) with atomic serialized writes.
- Persist per authenticated user only preferences (`/api/me/preferences`), workspace widget placement (`/api/me/workspace-widgets`), favourite app IDs (`/api/me/apps`), app channel selections (`/api/me/app-channels`), widget state (`/api/me/widget-state`), widget collapse (`/api/me/widget-collapse`), and OAuth sessions and codes; keep app catalog, compositions, releases, and other shared records at top level.
- Derive the user from the session cookie rather than a client owner ID, validate payloads, reject writes missing required capabilities with `403`, remove all `localStorage` use except the transient PKCE request in `sessionStorage`, and use relative `/api` URLs through the local backend proxy.
- Validate the session before the shell route matches, load preferences and state in order, and reset preferences, revoke the session, and clear shared widget state on logout.

### Simulated OAuth, access, roles, and capabilities

- Simulate OAuth with an Authorization Code and PKCE-shaped flow and mock authorize, token, session validation, introspection, and revocation endpoints; provide a persona and group selector on the authorize screen.
- Guard routes to start login, provide an `auth/callback` route that validates a same-origin return URL, attach authorization in an HTTP interceptor with one refresh attempt, and never place tokens in browser storage, signals, or exposed state.
- Simulate a cookie-backed session with an opaque HttpOnly `showcase_mock_session` cookie and keep tokens in backend session state; a real implementation should use an HttpOnly session or refresh cookie.
- Model group access through `visible`, `locked`, and `hidden` levels evaluated from app to workspace to widget with the most restrictive result winning, defaulting to `visible` when no rule matches, always granting owners visible access to created apps, and covering seeded tabs and workspaces.
- Compute effective access decisions on the backend and have the client consume them keyed by stable resource IDs without hardcoding group names in components; apply access to apps, workspaces, widgets, the widget menu, and backend list and write endpoints.
- Reconcile open tabs and active workspace against effective access, keep hidden widgets unmounted, unfetched, and unseeded, render locked widgets as disabled placeholders, and clear user-scoped runtime state on logout or revocation.
- Add workspace roles `workspace-admin`, `workspace-member`, and `workspace-viewer`; only `workspace-admin` receives the capabilities `manageWidgets`, `manageWorkspaces`, `manageApps`, and `switchAppChannel`.
- Return role and capabilities in the session beside groups and effective access, validate them in `OAuthApi`, and derive readonly capability signals in showcase `AccessService` so components use capabilities rather than role or group names.
- Gate widget management (add, edit, remove, drag, resize, layout saves) and the sidebar `Actions` section with `manageWidgets`, workspace catalog writes with `manageWorkspaces`, app catalog writes with `manageApps`, and app channel switching with `switchAppChannel`, enforcing all on the backend with `403`.
- Keep `AuthService` as a showcase core singleton owning status, user, groups, role, capabilities, expiry, login, logout, refresh, and validation, keep `AccessService` derived from session decisions, keep route guards, callback, and interceptor imperative, and do not add NgRx or a global store for auth.

### Admin-managed app and workspace catalog

- Store the shared catalog in backend state at `state.catalog` as `{ seeded, apps }`, seeded from `tools/local-backend/catalog/app-catalog.seed.mjs`, with seeded apps using stable IDs (`builtin:interopability-test`, `builtin:console-lab`, `builtin:orders`, `origin: "builtin"`), workspace keys, and widget placements.
- Create managed apps with `managed:<uuid>` IDs, an `origin: "managed"` marker, a default `workspace` key, and immutable slugs and workspace keys generated with `uniqueSlug()` and `uniqueWorkspaceKey()`.
- Keep per-user records to preferences, workspace widgets, favourites, channel selections, collapse, and widget state; migrate legacy `createdApps`, `created:` IDs, and `workspaceMetadata` overrides into the shared catalog, and keep legacy `created:` IDs visible through `AccessService`.
- Expose CRUD routes for `/api/apps` and `/api/apps/:appId/workspaces`, return visible apps only, require `manageApps` or `manageWorkspaces`, return `401`, `403`, `404`, `400`, and `409` (deleting the last workspace), and cascade app deletion by pruning every user's matching favourites, channel selections, workspace widgets, legacy metadata, and widget state keys.
- Add a route-scoped `AppCatalogStore` and persistence client that loads with `rxResource()`, serializes mutations in submission order, applies validated server responses, exposes readonly state and intent methods (`createApp`, `updateApp`, `deleteApp`, `createWorkspace`, `updateWorkspace`, `deleteWorkspace`, `reload`), and keep `UserAppsStore` for per-user favourites only.
- Derive app cards from catalog records with `Built-in app` and `Managed app` labels, gate admin controls through `AccessService`, put the app editor in an app editor dialog with confirmation, add workspace delete confirmation, and derive `ShowcaseHostBridge.apps()` from catalog cards.
- Derive shell open tabs from ordered open app IDs and catalog cards so catalog changes update tab labels, icons, and workspaces automatically; drop missing open app IDs with next, previous, or Apps fallback, remove widget layouts, widget state, and workspace selections for removed workspaces, and remove channel selections for deleted apps; wait for catalog load before applying routes, show error banners, and disable deleting the last workspace.
- Keep catalog mutations serialized and server-applied rather than optimistic; hard deletion with cascade cleanup is the policy, with soft-delete deferred.

## Alternatives considered

- **Use NgRx Store, SignalStore, or a global store** - rejected because signals and scoped services cover state without global coupling; a feature-scoped store requires a documented exception.
- **Copy catalog records into stored shell tabs and reconcile them manually** - rejected because open tabs are derived from ordered open app IDs and catalog cards, avoiding duplicate server state and manual equality checks.
- **Keep seeded workspace tabs and AppShell mock state seeding** - rejected because catalog apps own workspaces and widget placement; the fixture helper remains available for callers that supply explicit seed tabs.
- **Keep application state in `localStorage`, `sessionStorage`, or IndexedDB** - rejected because state must be per-user and backend-persisted.
- **Pass widget state through `preset` inputs or keep all widget state types in shared-state** - rejected because inputs carry identity and context only and shared-state stays widget-agnostic.
- **Add per-widget persistence endpoints or call `HttpClient` from widgets** - rejected because generic state and host-owned persistence avoid per-widget host and backend edits.
- **Persist all component signals or keep a separate grid-state endpoint** - rejected because widgets opt into serializable state and one generic path owns hydration, saving, pruning, and limits.
- **Keep `MockOAuthServer` in the browser or accept a client owner ID** - rejected because access must be backend-authoritative and tokens must stay private.
- **Evaluate group rules in components or default deny** - rejected because backend-computed decisions prevent client drift and default allow keeps existing resources reachable.
- **Hide locked resources or show disabled actions with a role hint** - rejected because locked items stay visible and disabled for clarity while restricted roles do not see admin actions.
- **Rely on manifest or UI filtering for security** - rejected because remotes are publicly fetchable and backend endpoints must enforce access.
- **Keep static built-in apps, per-user workspace metadata, or a separate per-user catalog** - rejected because apps and workspaces are shared admin-managed resources.
- **Allow slug or workspace key changes, deleting the last workspace, or optimistic catalog mutations** - rejected because stable IDs and server-validated state keep routes, placements, and cleanup consistent.

## Consequences

- State has clear owners and one generic persisted widget state path, with per-placement isolation and backend persistence per user.
- Showcase state survives reloads and backend restarts per persona and resets by deleting `tmp/local-backend/state.json` and restarting the backend.
- Auth and access are backend-authoritative, sessions use an opaque cookie, and components use capability signals and effective access decisions.
- Admins manage apps and workspaces in the shared catalog, and deletion cascades through dependent user state while the shell reconciles open tabs.
- The local backend owns both shared records and per-user state, and catalog and workspace metadata load asynchronously.

## References

- [state-management.md](../../apps/showcase/docs/state-management.md)
- [auth-and-access.md](../../apps/showcase/docs/auth-and-access.md)
- [apps-directory.md](../../apps/showcase/docs/apps-directory.md)
- [workspace-widgets.md](../../apps/showcase/docs/workspace-widgets.md)
- [widget-dialogs.md](../../apps/showcase/docs/widget-dialogs.md)
- [widget-state-persistence.md](../../libs/shared-state/docs/widget-state-persistence.md)
- [ADR 0012](./0012-widget-dialogs.md)
- [local-backend.md](../../tools/local-backend/docs/local-backend.md)
- [testing-utils.md](../../libs/testing-utils/docs/testing-utils.md)
- [state-management skill](../../.agents/skills/state-management/SKILL.md)
- `libs/shared-state/src/lib/widget-state.service.ts`
- `apps/showcase/src/app/core/state/auth.service.ts`
- `apps/showcase/src/app/core/state/access.service.ts`
- `apps/showcase/src/app/features/apps/state/app-catalog/app-catalog.store.ts`
- `tools/local-backend/auth/user-routes.mjs`
- `tools/local-backend/catalog/catalog-routes.mjs`
