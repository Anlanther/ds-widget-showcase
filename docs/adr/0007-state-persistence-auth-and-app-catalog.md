# ADR 0007: State Management, Persistence, Auth, and App Catalog

## Status

Accepted; the mock role set is superseded by [ADR 0016](./0016-single-admin-mock-identity-baseline.md).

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
NgRx and global stores were rejected in favor of signals and services, and all `localStorage` application state was rejected in favor of a local backend.
Widgets need generic persisted state without new endpoints and isolated per-placement local state, and showcase needs realistic mock seeds.
Access control must be backend-authoritative with groups, roles, and capabilities, and apps and workspaces are shared admin-managed resources.

## Decision

### Signals, services, and state ownership

- Use Angular signals, `computed()`, `linkedSignal()`, and `resource()` with services instead of NgRx Store or SignalStore, add no global application store without a documented cross-domain requirement, and standardize these rules in the `state-management` skill and Angular instructions.
- Keep transient view state in the component, sibling-shared state in a feature service, app-wide state in a core service, and route-lifetime state in a route-scoped provider, sharing host-remote state only through typed contracts or shared singletons in `@shared-state/shared-state`.
- Use `resource()` for async loading, error, and retry state, `linkedSignal()` for local state resetting on host changes, `computed()` rather than `effect()` for derived state, and `state/` rather than `store/` for feature state folders.

### Widget-local state and generic persistence

- Give complex widget-local state a component-provided store at `src/app/state/<name>.store.ts` listed in the widget `providers` so each placement gets an isolated instance destroyed with the component; simple widgets stay on component-local signals.
- Keep the store behind readonly signals and intent methods with pure helpers beside it, pass host identity signals and `onAction`, prefix `debugName` with the store name, and leave templates, host inputs, channel adaptation, and AG Grid bindings to the component or a companion binding service.
- Persist widget-owned state per signed-in user through `GET`/`PUT /api/me/widget-state` under `users[userId].widgetState`, keyed by `widgetStateKey({ appId, workspaceId, widgetId, key })`, inside a generic `{ schemaVersion: number, state: object }` envelope that the backend validates for key length, finite version, object state, and payload size.
- Never validate widget-specific fields in the backend, let any authenticated user read and write their own state, and keep state types, defaults, schema versions, parsers, migrations, and keys inside each widget remote.
- Provide `WidgetStateService` and `PersistedWidgetState<TState>` in `@shared-state/shared-state` for the snapshot map, host hydrate/connect bridge, and typed reads and writes; persisted state outranks host seed, which outranks widget default, and explicitly saved empty state stays authoritative; see [widget-state-persistence.md](../../libs/shared-state/docs/widget-state-persistence.md).
- Provide `WidgetStateStore` and `WidgetStatePersistence` in showcase to load state after design system preferences and before workspace widgets mount, debounce serialized writes, report errors, prune removed placements, and reset on logout; see [state-persistence.md](../../apps/showcase/docs/state-persistence.md).
- Keep `SharedStateService` as non-persisted host seed state, delegate grid state to `widgetStateKey` through `gridStateKey` in `@widget-kit/grid` with legacy `gridState` entries migrated, and keep standalone previews session-only without a host persistence handler.
- Treat widget dialogs as transient route-scoped state with synthetic `dialog:<uuid>` identities, session-only size memory, and pruning after target destruction; see [ADR 0012](./0012-widget-dialogs.md).

### Mock state seeding and local backend

- Create `@testing-utils/testing-utils` with one opaque mock data file per widget under `libs/testing-utils/src/lib/mock-data/`, exporting `resolveWidgetMockState(type, preset)` and `createMockWidgetStates(tabs)`, register every widget in `WIDGET_MOCK_STATES`, never seed widget state from `AppShell`, let workspace widget entries select a fixture with an optional `preset`, and seed nothing when no fixture matches; see [testing-utils.md](../../libs/testing-utils/docs/testing-utils.md).
- Run `tools/local-backend` as a local Node HTTP backend on port `4400` serving `/api`, persisting to `tmp/local-backend/state.json` (overridable with `LOCAL_BACKEND_STATE_FILE`) with atomic serialized writes; see [local-backend.md](../../tools/local-backend/docs/local-backend.md).
- Persist per authenticated user only preferences, workspace widget placement, favourite app IDs, app channel selections, widget state, widget collapse, and OAuth sessions and codes; keep app catalog, releases, and other shared records at top level.
- Derive the user from the session cookie rather than a client owner ID, validate payloads, reject writes missing required capabilities with `403`, remove all `localStorage` use except the transient PKCE request in `sessionStorage`, and use relative `/api` URLs through the local backend proxy.
- Validate the session before the shell route matches, load preferences and state in order, and reset preferences, revoke the session, and clear shared widget state on logout.

### Simulated OAuth, access, roles, and capabilities

- Simulate OAuth with an Authorization Code and PKCE-shaped flow and mock authorize, token, session validation, introspection, and revocation endpoints with a persona and group selector; see [auth-and-access.md](../../apps/showcase/docs/auth-and-access.md).
- Guard routes to start login, provide an `auth/callback` route validating a same-origin return URL, attach authorization in an HTTP interceptor with one refresh attempt, never place tokens in browser storage, signals, or exposed state, and simulate a cookie-backed session with an opaque HttpOnly `showcase_mock_session` cookie whose tokens stay in backend session state; a real implementation should use an HttpOnly session or refresh cookie.
- Model group access through `visible`, `locked`, and `hidden` levels evaluated from app to workspace to widget with the most restrictive result winning, defaulting to `visible`, always granting owners visible access to created apps, and covering seeded tabs and workspaces.
- Compute effective access decisions on the backend, consume them by stable resource ID without hardcoding group names, apply them to apps, workspaces, widgets, the widget menu, and backend list and write endpoints, keep hidden widgets unmounted, unfetched, and unseeded, render locked widgets as disabled placeholders, reconcile open tabs and the active workspace, and clear user-scoped runtime state on logout or revocation.
- Add workspace roles `workspace-admin`, `workspace-member`, and `workspace-viewer`, where only `workspace-admin` receives `manageWidgets`, `manageWorkspaces`, `manageApps`, and `switchAppChannel`, returned in the session and validated in `OAuthApi`, and exposed as readonly capability signals in `AccessService` so components use capabilities rather than role or group names.
- Gate widget management, the sidebar `Actions` section, workspace catalog writes, app catalog writes, and app channel switching with those capabilities, enforcing all on the backend with `403`.
- Keep `AuthService` as a showcase core singleton owning session status, login, logout, refresh, and validation, keep `AccessService` derived from session decisions, keep route guards, callback, and interceptor imperative, and add no NgRx or global store for auth.

### Admin-managed app and workspace catalog

- Store the shared catalog in backend state at `state.catalog` as `{ seeded, apps }`, seeded from `tools/local-backend/catalog/app-catalog.seed.mjs` with stable seeded IDs (`builtin:interopability-test`, `builtin:console-lab`, `builtin:orders`, `builtin:ai-chat`) and `origin: "builtin"`.
- Create managed apps with `managed:<uuid>` IDs, an `origin: "managed"` marker, a default `workspace` key, and immutable slugs and workspace keys generated with `uniqueSlug()` and `uniqueWorkspaceKey()`.
- Keep per-user records to preferences, workspace widgets, favourites, channel selections, collapse, and widget state, migrate legacy `createdApps`, `created:` IDs, and `workspaceMetadata` overrides into the shared catalog, and keep legacy `created:` IDs visible through `AccessService`.
- Expose CRUD routes for `/api/apps` and `/api/apps/:appId/workspaces`, return visible apps only, require `manageApps` or `manageWorkspaces`, return `401`, `403`, `404`, `400`, and `409` (deleting the last workspace), and cascade app deletion by pruning every user's matching favourites, channel selections, workspace widgets, legacy metadata, and widget state keys.
- Add a route-scoped `AppCatalogStore` and persistence client that loads with `rxResource()`, serializes mutations in submission order, applies validated server responses, and exposes readonly state and intent methods, while `UserAppsStore` keeps per-user favourites only.
- Derive app cards from catalog records with `Built-in app` and `Managed app` labels, gate admin controls through `AccessService`, put the app editor in a dialog with confirmation, add workspace delete confirmation, and derive `ShowcaseHostBridge.apps()` from catalog cards.
- Derive shell open tabs from ordered open app IDs and catalog cards, drop missing open app IDs with next, previous, or Apps fallback, remove layouts, widget state, and workspace selections for removed workspaces and channel selections for deleted apps, wait for catalog load before applying routes, show error banners, and disable deleting the last workspace.
- Keep catalog mutations serialized and server-applied rather than optimistic; hard deletion with cascade cleanup is the policy, with soft-delete deferred; see [apps-directory.md](../../apps/showcase/docs/apps-directory.md) and [app-management.md](../../apps/showcase/docs/app-management.md).

## Alternatives considered

- **Use NgRx Store, SignalStore, or a global store** - rejected because signals and scoped services cover state without global coupling; a feature-scoped store requires a documented exception.
- **Copy catalog records into stored shell tabs and reconcile them manually** - rejected because open tabs are derived from ordered open app IDs and catalog cards.
- **Keep seeded workspace tabs and AppShell mock state seeding** - rejected because catalog apps own workspaces and widget placement; the fixture helper remains for explicit seed tabs.
- **Keep application state in `localStorage`, `sessionStorage`, or IndexedDB** - rejected because state must be per-user and backend-persisted.
- **Pass widget state through `preset` inputs or keep all widget state types in shared-state** - rejected because inputs carry identity and context only while shared-state stays widget-agnostic.
- **Add per-widget persistence endpoints or call `HttpClient` from widgets** - rejected because generic state and host-owned persistence avoid per-widget host and backend edits.
- **Persist all component signals or keep a separate grid-state endpoint** - rejected because widgets opt into serializable state and one generic path owns hydration, saving, pruning, and limits.
- **Keep `MockOAuthServer` in the browser or accept a client owner ID** - rejected because access must be backend-authoritative and tokens must stay private.
- **Evaluate group rules in components or default deny** - rejected because backend-computed decisions prevent client drift and default allow keeps resources reachable.
- **Hide locked resources or show disabled actions with a role hint** - rejected because locked items stay visible and disabled for clarity while restricted roles see no admin actions.
- **Rely on manifest or UI filtering for security** - rejected because remotes are publicly fetchable and backend endpoints must enforce access.
- **Keep static built-in apps, per-user workspace metadata, or a separate per-user catalog** - rejected because apps and workspaces are shared admin-managed resources.
- **Allow slug or workspace key changes, deleting the last workspace, or optimistic catalog mutations** - rejected because stable IDs and server-validated state keep routes, placements, and cleanup consistent.

## Consequences

- State has clear owners and one generic persisted widget state path, per-placement isolation, and backend persistence per user that survives reloads and backend restarts and resets by deleting `tmp/local-backend/state.json`.
- Auth and access are backend-authoritative, sessions use an opaque cookie, and components use capability signals and effective access decisions.
- Admins manage apps and workspaces in the shared catalog, deletion cascades through dependent user state, and the shell reconciles open tabs while catalog and workspace metadata load asynchronously.

## References

- [state-management.md](../../apps/showcase/docs/state-management.md)
- [auth-and-access.md](../../apps/showcase/docs/auth-and-access.md)
- [state-persistence.md](../../apps/showcase/docs/state-persistence.md)
- [widget-state-persistence.md](../../libs/shared-state/docs/widget-state-persistence.md)
- [apps-directory.md](../../apps/showcase/docs/apps-directory.md)
- [local-backend.md](../../tools/local-backend/docs/local-backend.md)
- [ADR 0012](./0012-widget-dialogs.md)
- [state-management skill](../../.agents/skills/state-management/SKILL.md)
