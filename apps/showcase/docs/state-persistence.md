# State Persistence

This document covers state lifetime, backend data flow, per-user persistence owners, and cleanup and reset rules.
Ownership lives in [state-ownership.md](./state-ownership.md), shared library owners in [state-ownership-shared.md](./state-ownership-shared.md), the widget contract in [state-management.md](./state-management.md), and debugging in [state-debugging.md](./state-debugging.md).

## State lifetime

- Open tabs and workspace grids stay mounted and hidden, so widget local state and channel subscriptions survive tab and workspace switches and reset on tab close or reload; persisted state restores on reload and remount; see [workspace-widgets.md](./workspace-widgets.md) and [app-channels.md](./app-channels.md).
- Route-provided stores live for the shell route session: `AppCatalogStore`, `AppCategoriesStore`, `CompositionsStore`, `WidgetLifecycleStore`, `WorkbenchStore`, and `AppChannelStore` load from the backend, while `WorkspaceSidebarStore`, `WorkspaceSelectionStore`, `ShellNavigationStore`, `WidgetDialogStore`, and `ShowcaseHostBridge` keep session state until reload or logout.
- `WidgetStateStore` loads widget state from `/api/me/widget-state` during session initialization, before workspace widgets mount, and saves per widget placement through the shared `WidgetStateService`; snapshots survive reloads, isolate placements across apps, workspaces, and widget UUIDs, and are pruned when a widget is removed.
- `WidgetCollapseStore` loads collapse preferences from `/api/me/widget-collapse` during session initialization, keyed by stable widget type ID rather than placement, and resets on logout.
- `WidgetDialogStore` closes open dialogs when the active app tab or selected workspace changes, remembers resized dimensions per app and widget type in memory, and finalizes remaining dialogs on route destruction.
- Dialog target widgets are transient: their `dialog:<uuid>` widget state is pruned on close after the target component has flushed and destroyed its controllers, so no dialog slices remain in `/api/me/widget-state`.
- `WorkspacePage` reads the selected workspace from `WorkspaceSelectionStore`, and dialogs use `linkedSignal()` to reset form state when open state or source changes.
- `SharedStateService` keys host seed state by `widgetId` and `workspaceId` in the shared singleton, not a long-lived remote copy; load server data through a shared repository or `rxResource()` before seeding state.
- Persisted state takes precedence over host seed state, which takes precedence over widget defaults; an explicitly saved empty state, such as cleared filters or messages, remains authoritative.

## Backend data flow

There is no backend push channel; request/response over Angular `HttpClient` is the only way backend data enters showcase, and widget remotes never call the backend directly.
Showcase owns every request: facade services call relative `/api/...` URLs, [api-base-url.interceptor.ts](../src/app/core/config/api-base-url.interceptor.ts) rewrites them with the runtime `apiBaseUrl` and applies the `cookie` (`withCredentials`) or `bearer` (`Authorization` plus `X-Showcase-Session-Mode`) auth strategy, and persistence facades validate responses before a store exposes them.
Local development proxies `/api` to `SHOWCASE_LOCAL_BACKEND` through [proxy.local.config.cjs](../proxy.local.config.cjs); deployed builds call the configured backend directly.
Route and root stores hold loaded records in signals; `WidgetStateStore` hydrates `WidgetStateService` snapshots, widgets read and write typed slices through `PersistedWidgetState<T>`, and `SharedStateService` carries non-persisted host seed state as a fallback.

```mermaid
flowchart TD
    subgraph Browser["Showcase (Angular host)"]
        Stores["Route and root stores<br/>AuthService, AppCatalogStore, AppCategoriesStore, CompositionsStore,<br/>WorkbenchStore, WidgetStateStore, UserAppsStore, AppChannelStore"]
        Facades["Persistence facades<br/>OAuthApi, AppCatalogPersistence, AppCategoriesPersistence, CompositionsPersistence,<br/>WidgetStatePersistence, UserAppsPersistence, ..."]
        Interceptor["apiBaseUrlInterceptor<br/>/api URL rewrite + cookie or bearer auth"]
        WidgetState["WidgetStateService (shared singleton)"]
        Widget["Widget remote<br/>PersistedWidgetState or GridStateController"]
        Seed["SharedStateService<br/>non-persisted host seed"]
    end

    Proxy["dev proxy (local development)"]
    Backend["local-backend :4400<br/>oauth, catalog, composition, release and user routes"]
    StateFile["tmp/local-backend/state.json"]
    Mock["Domain mock services"]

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
    Mock --> Stores
```

## Backend persistence

Showcase state is stored in [tools/local-backend](../../../tools/local-backend/docs/local-backend.md), which owns the catalog (`/api/apps`, `/api/app-categories`), shared composition definitions and publications, per-user state (`/api/me/*`), capability checks, the state file, and session cookies; endpoint and storage details live in [local-backend.md](../../../tools/local-backend/docs/local-backend.md).
The backend stores `compositions` and `compositionPublications` as top-level records separate from `catalog` and per-user `users`, seeds reviewed fixtures from `configuration/apps` on reset, and returns `409` for stale definition, import, or publication revisions.

Client persistence owners:

- **Auth**: [oauth-api.ts](../src/app/core/backend/oauth-api.ts) and [auth.service.ts](../src/app/core/state/auth.service.ts) handle session validation, sign-in, logout, and access; see [auth-and-access.md](./auth-and-access.md).
- **Preferences**: [design-system-preferences.ts](../src/app/core/state/design-system-preferences.ts) validates preference payloads, and [design-system-preferences.service.ts](../src/app/core/state/design-system-preferences.service.ts) applies them to `DsDesignSystemService` and queues `PUT /api/me/preferences` writes.
- **App catalog**: [app-catalog.persistence.ts](../src/app/features/apps/state/app-catalog/app-catalog.persistence.ts) validates `/api/apps` responses and serializes app and workspace CRUD requests; [app-catalog.store.ts](../src/app/features/apps/state/app-catalog/app-catalog.store.ts) loads through `rxResource()` and serializes mutations with `concatMap`, applying validated server responses and exposing `apps`, `cards`, `loaded`, `loading`, `loadError`, `saveError`, and `saving`. `AppsDirectory` and `WorkspacePage` gate mutations with `AccessService.canManageApps()` and `canManageWorkspaces()`, and the backend rejects missing capabilities with `403`. Workspace records include `layoutMode` (`fit` or `scroll`), updated through `AppCatalogStore.updateWorkspace()` and preserved on metadata edits.
- **App categories**: [app-categories.persistence.ts](../src/app/features/apps/state/app-categories/app-categories.persistence.ts) validates `/api/app-categories` responses; [app-categories.store.ts](../src/app/features/apps/state/app-categories/app-categories.store.ts) loads the registry through `rxResource()`, exposes category options, default category and accent resolution, and provides the fallback registry before resolution or on failure; [app-category.model.ts](../src/app/features/apps/models/app-category.model.ts) holds registry types and resolution helpers.
- **Compositions**: [compositions.persistence.ts](../src/app/features/compositions/state/compositions.persistence.ts) maps composition, project, publication, catalogue search and versioned export calls; parser modules under `state/` validate responses; [compositions.store.ts](../src/app/features/compositions/state/compositions.store.ts) loads through `rxResource()` and serializes save, import and publish mutations through [compositions.mutations.ts](../src/app/features/compositions/state/compositions.mutations.ts) with `concatMap`. The backend authorizes writes and publications through workflow maintainer teams from the owner project registry.
- **User apps**: [user-apps.persistence.ts](../src/app/features/apps/state/user-apps.persistence.ts) validates and serializes `favouriteAppIds` snapshots, while [user-apps.store.ts](../src/app/features/apps/state/user-apps.store.ts) loads through `resource()` and saves through `toggleFavourite()` and `removeFavourite()`.
- **Workbench**: [workbench.persistence.ts](../src/app/features/workbench/state/workbench/workbench.persistence.ts) validates and serializes workspace widgets through Observables, while [workbench.store.ts](../src/app/features/workbench/state/workbench/workbench.store.ts) loads through `rxResource()`, overlays local edits keyed by `workspaceId`, debounces and serializes saves, and exposes `loading`, `loadError`, `saveError`, and add, remove, metadata, and layout intent methods; [widget-layout.ts](../src/app/features/workbench/state/workbench/widget-layout.ts) holds pure layout and UUID helpers. `WorkbenchPersistence` parses and serializes the optional placement `frame` object with boolean `hideHeader` and `transparentBackground` keys; the backend rejects malformed frame payloads with HTTP `400`.
- **App channels**: [app-channel.persistence.ts](../src/app/features/workbench/state/app-channel/app-channel.persistence.ts) uses shared channel map helpers, while [app-channel.store.ts](../src/app/features/workbench/state/app-channel/app-channel.store.ts) loads through `resource()`, saves through intent methods, removes deleted app selections with `removeApp()`, and syncs selections into `InteropService`.
- **Widget state**: [widget-state.persistence.ts](../src/app/core/state/widget-state.persistence.ts) reads and writes `GET` and `PUT /api/me/widget-state`, while [widget-state.store.ts](../src/app/core/state/widget-state.store.ts) connects `WidgetStateService`, loads during session initialization, debounces and serializes writes, reports load and save errors, resets on logout, prunes snapshots with `removeWidget()` when a workspace widget is removed, and prunes a workspace's snapshots with `removeWorkspace()` when a catalog workspace is removed.
- **Widget collapse**: [widget-collapse.persistence.ts](../src/app/core/state/widget-collapse.persistence.ts) reads and writes `GET` and `PUT /api/me/widget-collapse`, while [widget-collapse.store.ts](../src/app/core/state/widget-collapse.store.ts) loads during session initialization, debounces and serializes writes, reports load and save errors, resets on logout, and exposes `toggle()` and `setCollapsed()`; [widget-collapse.model.ts](../src/app/core/state/widget-collapse.model.ts) validates and serializes the widget type map.

## Workspace widget state

`WorkbenchStore` is a feature-scoped store provided on the shell route in [app.routes.ts](../src/app/app.routes.ts).
Widget instances are added from the floating widget menu or `WidgetEditorDialog`; see [workspace-widgets.md](./workspace-widgets.md) for widget editing and definition syncing.
Shared composition definitions live at `/api/compositions` and per-user placements and layout at `/api/me/workspace-widgets`; see [compositions.md](./compositions.md).
Every widget edit saves the full workspace widget map to `/api/me/workspace-widgets` through a serialized, debounced write queue, so edits survive tab switches and reloads for the signed-in user.

## Cleanup and reset

- Deleting a catalog app or workspace triggers backend cascade cleanup for every user's favourites, app channel selections, workspace widgets, migrated workspace metadata overrides, and widget state snapshot entries, while shell navigation catalog cleanup removes matching route-scoped layouts, widget state, workspace selections, and app channel selections.
- Removing a widget deletes it from `WorkbenchStore`, clears its entry in `SharedStateService`, and calls `WidgetStateStore.removeWidget({ appId, workspaceId, widgetId })` so every saved slice, including grid snapshots, for that placement is pruned; other placements of the same widget type stay untouched because state keys include the widget instance UUID.
- Widget collapse preferences are intentionally type-scoped rather than placement-scoped, so removing a widget or workspace leaves the user's collapsed type preference in place for future placements of that type and is not part of cascade cleanup.
- `AuthService` awaits `WidgetStateStore.load()` and `WidgetCollapseStore.load()` after preferences during session validation and OAuth callback completion, so saved widget state and collapse preferences are hydrated before shell widgets mount.
- `AuthService.logout()` revokes the session, clears shared widget seed states, resets app channel assignments, resets widget state through `WidgetStateStore.reset()`, resets collapse preferences through `WidgetCollapseStore.reset()`, resets the navigation lock, clears notification history and design system preferences, and starts authorization again.
- Standalone remote previews do not share host preferences or backend sessions and start from their bootstrap `provideDesignSystem()` defaults.
