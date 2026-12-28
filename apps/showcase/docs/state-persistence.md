# State Persistence

This document covers state lifetime, workspace widget state, backend data flow, and backend persistence.
State ownership and file placement live in [state-ownership.md](./state-ownership.md), the widget contract lives in [state-management.md](./state-management.md), and debugging entry points live in [state-debugging.md](./state-debugging.md).

## State lifetime

Open tabs and workspace grids stay mounted and hidden, so widget local state and channel subscriptions survive tab and workspace switches and reset on tab close or reload; persisted widget state restores on reload and when a widget mounts again; the keep-alive behavior is documented in [workspace-widgets.md](./workspace-widgets.md) and [app-channels.md](./app-channels.md).

Route-provided stores live for the shell route session: `AppCatalogStore`, `AppCategoriesStore`, `CompositionsStore`, `WidgetLifecycleStore`, `WorkbenchStore`, and `AppChannelStore` load from the backend, while `WorkspaceSidebarStore`, `WorkspaceSelectionStore`, `ShellNavigationStore` with its open app IDs and active tab, `WidgetDialogStore`, and `ShowcaseHostBridge` keep session state until reload or logout.
`WidgetDialogStore` closes open dialogs when the active app tab or selected workspace changes, remembers resized dialog dimensions per app and widget type in memory, and finalizes remaining dialogs when the route is destroyed.
Dialog target widgets are transient: their `dialog:<uuid>` widget state is pruned on close after the target component has flushed and destroyed its controllers, so no dialog slices remain in `/api/me/widget-state`.
Widget state is loaded by `WidgetStateStore` from `/api/me/widget-state` during session initialization, before workspace widgets mount, and is saved per widget placement through the shared `WidgetStateService`.
Widget state snapshots survive reloads, isolate multiple placements of the same widget across apps, workspaces, and widget UUIDs, and are pruned for a placement when that widget is removed.
Widget collapse preferences are loaded by `WidgetCollapseStore` from `/api/me/widget-collapse` during session initialization, keyed by stable widget type ID rather than placement, saved through intent methods with debounced serialized writes, and reset on logout.
`WorkspacePage` reads the selected workspace from `WorkspaceSelectionStore`, and dialogs use `linkedSignal()` to reset form state when their open state or source changes.
`SharedStateService` keys host seed state by `widgetId` and `workspaceId` in the shared singleton rather than keeping a hidden long-lived copy in the remote; server data should be loaded through a shared repository or `rxResource()` layer before seeding shared state.
Persisted state takes precedence over host seed state, which takes precedence over widget defaults; an explicitly saved empty state, such as cleared filters or messages, remains authoritative.

## Backend data flow

There is no backend push channel; request/response over Angular `HttpClient` is the only way backend data enters showcase, and widget remotes never call the backend directly.
Showcase itself owns every request: facade services call relative `/api/...` URLs, [api-base-url.interceptor.ts](../src/app/core/config/api-base-url.interceptor.ts) rewrites them with the runtime `apiBaseUrl` and applies the `cookie` (`withCredentials`) or `bearer` (`Authorization` plus `X-Showcase-Session-Mode`) auth strategy, and every response is parsed and validated by its persistence facade before a store exposes it.
Local development proxies `/api` to `SHOWCASE_LOCAL_BACKEND` through [proxy.local.config.cjs](../proxy.local.config.cjs), while deployed builds call the configured backend directly.
Route and root stores hold the loaded records in signals; `WidgetStateStore` hydrates `WidgetStateService` snapshots, widgets read and write typed slices through `PersistedWidgetState<T>`, and `SharedStateService` carries non-persisted host seed state as a fallback.

```mermaid
flowchart TD
    subgraph Browser["Showcase (Angular host)"]
        Stores["Route and root stores<br/>AuthService, AppCatalogStore, AppCategoriesStore, CompositionsStore,<br/>WorkbenchStore, WidgetStateStore, UserAppsStore, AppChannelStore"]
        Facades["Persistence facades<br/>OAuthApi, AppCatalogPersistence, AppCategoriesPersistence, CompositionsPersistence,<br/>WidgetStatePersistence, UserAppsPersistence, ..."]
        Interceptor["apiBaseUrlInterceptor<br/>/api URL rewrite + cookie or bearer auth"]
        WidgetState["WidgetStateService<br/>(shared singleton)"]
        Widget["Widget remote<br/>PersistedWidgetState or GridStateController"]
        Seed["SharedStateService<br/>non-persisted host seed"]
    end

    Proxy["dev proxy proxy.local.config.cjs<br/>local development only"]
    Backend["local-backend :4400<br/>oauth, catalog, composition, release and user routes"]
    StateFile["tmp/local-backend/state.json"]
    MockServices["Domain mock services<br/>order, instrument, research, portfolio, user-directory"]

    Stores --> Facades --> Interceptor
    Interceptor -->|"relative /api"| Proxy --> Backend
    Interceptor -->|"runtime apiBaseUrl"| Backend
    Backend --> StateFile
    Backend -.->|"validated JSON"| Facades
    Stores -->|"hydrate on session init"| WidgetState
    WidgetState -->|"select persisted or grid state"| Widget
    Seed -->|"fallback when no saved snapshot"| Widget
    Widget -->|"update typed slice"| WidgetState
    WidgetState -->|"persist handler"| Stores
    MockServices --> Stores
```

## Backend persistence

Showcase state is stored in [tools/local-backend](../../../tools/local-backend/docs/local-backend.md), which owns the shared app and workspace catalog at `/api/apps`, the canonical app category registry at `/api/app-categories`, shared composition definitions and publications at `/api/compositions` and `/api/environments/:environment/compositions`, catalogue search at `/api/catalogues/:environment/search`, per-user state under `/api/me/*`, capability checks, the state file, and session cookies.
The backend stores `compositions` and `compositionPublications` as separate top-level records from `catalog` and per-user `users`, seeds reviewed fixtures from `configuration/apps` on reset, and returns `409` for stale definition, import or publication revisions.
The client calls relative `/api` endpoints through `HttpClient`; [proxy.local.config.cjs](../proxy.local.config.cjs) proxies `/api` to the backend on port `4400` during local development, and endpoint and storage details live in [local-backend.md](../../../tools/local-backend/docs/local-backend.md).
Showcase client persistence owners:

- [oauth-api.ts](../src/app/core/backend/oauth-api.ts) and [auth.service.ts](../src/app/core/state/auth.service.ts) handle session validation, sign-in, logout, and access; see [auth-and-access.md](./auth-and-access.md).
- [design-system-preferences.ts](../src/app/core/state/design-system-preferences.ts) validates preference payloads, and [design-system-preferences.service.ts](../src/app/core/state/design-system-preferences.service.ts) applies them to `DsDesignSystemService` and queues `PUT /api/me/preferences` writes.
- [app-catalog.persistence.ts](../src/app/features/apps/state/app-catalog/app-catalog.persistence.ts) validates `/api/apps` responses and serializes app and workspace create, update, and delete requests, while [app-catalog.store.ts](../src/app/features/apps/state/app-catalog/app-catalog.store.ts) loads through `rxResource()`, serializes mutations with `concatMap`, applies validated server responses, and exposes `apps`, `cards`, `loaded`, `loading`, `loadError`, `saveError`, and `saving`; `AppsDirectory` and `WorkspacePage` gate mutations with `AccessService.canManageApps()` and `canManageWorkspaces()`, and the backend rejects missing capabilities with `403`.
- [app-categories.persistence.ts](../src/app/features/apps/state/app-categories/app-categories.persistence.ts) validates `/api/app-categories` responses, while [app-categories.store.ts](../src/app/features/apps/state/app-categories/app-categories.store.ts) loads the registry through `rxResource()`, exposes category options, default category and accent resolution, and provides the fallback registry used before the response resolves or when loading fails; [app-category.model.ts](../src/app/features/apps/models/app-category.model.ts) holds the registry types and resolution helpers.
- Workspace catalog records include `layoutMode` (`fit` or `scroll`) for the workspace grid; `WorkspacePage` changes it through `AppCatalogStore.updateWorkspace()` from the sidebar toggle, and workspace metadata edits preserve it.
- [compositions.persistence.ts](../src/app/features/compositions/state/compositions.persistence.ts) maps composition, project, publication, catalogue search and versioned export HTTP calls, while [compositions.parsers.ts](../src/app/features/compositions/state/compositions.parsers.ts), [catalogue.parsers.ts](../src/app/features/compositions/state/catalogue.parsers.ts) and [response-parsing.ts](../src/app/features/compositions/state/response-parsing.ts) validate the responses, and [compositions.store.ts](../src/app/features/compositions/state/compositions.store.ts) loads definitions, projects, publications and catalogue results through `rxResource()`, serializes save, import and publish mutations through [compositions.mutations.ts](../src/app/features/compositions/state/compositions.mutations.ts) with `concatMap`, and exposes readonly state plus intent methods; the backend authorizes writes and publications through workflow maintainer teams from the owner project registry.
- [user-apps.persistence.ts](../src/app/features/apps/state/user-apps.persistence.ts) validates and serializes `favouriteAppIds` snapshots, while [user-apps.store.ts](../src/app/features/apps/state/user-apps.store.ts) loads through `resource()` and saves through `toggleFavourite()` and `removeFavourite()`.
- [workbench.persistence.ts](../src/app/features/workbench/state/workbench/workbench.persistence.ts) validates and serializes workspace widgets through Observables, while [workbench.store.ts](../src/app/features/workbench/state/workbench/workbench.store.ts) loads through `rxResource()`, overlays local edits, and debounces and serializes saves with RxJS operators; [widget-layout.ts](../src/app/features/workbench/state/workbench/widget-layout.ts) contains pure layout helpers.
- [app-channel.persistence.ts](../src/app/features/workbench/state/app-channel/app-channel.persistence.ts) uses the shared channel map helpers, while [app-channel.store.ts](../src/app/features/workbench/state/app-channel/app-channel.store.ts) loads through `resource()`, saves through intent methods, removes deleted app selections with `removeApp()`, and syncs selections into `InteropService`.
- [widget-state.persistence.ts](../src/app/core/state/widget-state.persistence.ts) reads and writes `GET` and `PUT /api/me/widget-state`, while [widget-state.store.ts](../src/app/core/state/widget-state.store.ts) connects `WidgetStateService`, loads during session initialization, debounces and serializes writes, reports load and save errors, resets on logout, prunes snapshots with `removeWidget()` when a workspace widget is removed, and prunes a workspace's snapshots with `removeWorkspace()` when a catalog workspace is removed.
- [widget-collapse.persistence.ts](../src/app/core/state/widget-collapse.persistence.ts) reads and writes `GET` and `PUT /api/me/widget-collapse`, while [widget-collapse.store.ts](../src/app/core/state/widget-collapse.store.ts) loads during session initialization, debounces and serializes writes, reports load and save errors, resets on logout, and exposes `toggle()` and `setCollapsed()`; [widget-collapse.model.ts](../src/app/core/state/widget-collapse.model.ts) validates and serializes the widget type map.
- Widget-owned state schemas, defaults, parsers, and keys live in each remote; `@widget-kit/grid` owns grid payload parsing and `GridStateController` over the generic `WidgetStateService`.

Deleting a catalog app or workspace triggers backend cascade cleanup for every user's favourites, app channel selections, workspace widgets, migrated workspace metadata overrides, and widget state snapshot entries, while shell navigation catalog cleanup removes matching route-scoped layouts, widget state, workspace selections, and app channel selections for the signed-in user.
Widget collapse preferences are type-scoped and intentionally remain after a widget or workspace is removed, so they are not part of cascade cleanup.
`AuthService` awaits `WidgetStateStore.load()` and `WidgetCollapseStore.load()` after preferences during session validation and OAuth callback completion, so saved widget state and collapse preferences are hydrated before shell widgets mount.
`AuthService.logout()` revokes the session, clears shared widget seed states, resets app channel assignments, resets widget state through `WidgetStateStore.reset()`, resets collapse preferences through `WidgetCollapseStore.reset()`, resets the navigation lock, clears notification history and design system preferences, and starts authorization again.
Standalone remote previews do not share host preferences or backend sessions and start from their bootstrap `provideDesignSystem()` defaults.

## Workspace widget persistence details

[workbench.store.ts](../src/app/features/workbench/state/workbench/workbench.store.ts) is a feature-scoped `WorkbenchStore` provided on the shell route in [app.routes.ts](../src/app/app.routes.ts).
It loads persisted widget instances through [workbench.persistence.ts](../src/app/features/workbench/state/workbench/workbench.persistence.ts) with `rxResource()`, overlays local edits in a signal keyed by `workspaceId`, debounces and serializes backend saves with RxJS operators, and exposes `loading`, `loadError`, `saveError`, and intent methods for adding, removing, updating metadata, and updating layout.
[widget-layout.ts](../src/app/features/workbench/state/workbench/widget-layout.ts) contains pure helpers that clamp sizes, find the first free grid position, and generate widget UUIDs.

Widget instances are added directly from the floating widget menu, `WidgetEditorDialog` edits widgets in the active workspace page and also supports add mode, and opening an app tab ensures its catalog workspace `widgetTypes` in every workspace definition through `ensureWidgetFromDefinition()`.
Shared composition definitions live in the local backend at `/api/compositions` with stable app, workspace and placement IDs, layout and required versioned interop links, while per-user placements and layout live in `/api/me/workspace-widgets`; see [compositions.md](./compositions.md).

Every widget edit saves the full workspace widget map to `/api/me/workspace-widgets` through a serialized, debounced write queue, so edits survive tab switches and reloads for the signed-in user.
`WorkbenchPersistence` parses and serializes the optional placement `frame` object with boolean `hideHeader` and `transparentBackground` keys, and the local backend rejects malformed frame payloads with HTTP `400` while preserving valid overrides.
Workspace metadata and workspace add, edit, and delete actions save through `AppCatalogStore` to the shared backend catalog and survive reloads for every user.

Removing a widget deletes it from the store, clears its entry in `SharedStateService`, and calls `WidgetStateStore.removeWidget({ appId, workspaceId, widgetId })` so every saved widget state slice, including grid snapshots, for that placement is pruned.
Removing one placement leaves widget state for other placements of the same widget type in the same or other workspaces untouched because state keys include the widget instance UUID.
Collapse preferences are intentionally type-scoped rather than placement-scoped, so removing a widget or workspace leaves the user's collapsed type preference in place for future placements of that type.
