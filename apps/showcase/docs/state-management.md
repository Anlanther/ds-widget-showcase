# State Management

Showcase implements the state-management skill across the host, route-scoped feature stores, and Module Federation widget remotes.
This document is the showcase ownership and wiring map; general state rules, implementation patterns, and validation steps live in the `state-management` skill and its `state-patterns.md` reference.

## Ownership

| Owner                  | State                                                                                                               | Location                                                                                                                                                                                                                                                                                                                                 |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Host shell             | Open and active tabs, shell notice, top-bar controls                                                                | [shell-navigation.store.ts](../src/app/shell/state/shell-navigation.store.ts), [shell.ts](../src/app/shell/shell.ts), [shell-routes.ts](../src/app/shell/utils/shell-routes.ts)                                                                                                                                                          |
| Workspace page         | Selected workspace, workspace notice, widget menu open state, and editor states                                     | [workspace-selection.store.ts](../src/app/features/workbench/state/workspace-selection/workspace-selection.store.ts), [workspace-page.ts](../src/app/features/workbench/workspace-page.ts)                                                                                                                                               |
| Workspace sidebar      | Collapsed state and adjusted width for the workspace sidebar                                                        | [workspace-sidebar.store.ts](../src/app/features/workbench/state/workspace-sidebar/workspace-sidebar.store.ts)                                                                                                                                                                                                                           |
| Workspace metadata     | Per-user workspace name, icon, description, and badge overrides                                                     | [workspace-metadata.store.ts](../src/app/features/workbench/state/workspace-metadata/workspace-metadata.store.ts), [workspace-metadata.persistence.ts](../src/app/features/workbench/state/workspace-metadata/workspace-metadata.persistence.ts)                                                                                         |
| App directory          | Search query, category, and tag filters over built-in apps                                                          | [apps-directory.ts](../src/app/features/apps/apps-directory.ts)                                                                                                                                                                                                                                                                          |
| User app preferences   | Favourite app IDs and created apps persisted per user                                                               | [user-apps.store.ts](../src/app/features/apps/state/user-apps.store.ts), [user-apps.persistence.ts](../src/app/features/apps/state/user-apps.persistence.ts)                                                                                                                                                                             |
| Workspace widgets      | Widget instance metadata, placement, and size keyed by workspace                                                    | [workbench.store.ts](../src/app/features/workbench/state/workbench/workbench.store.ts), [workbench.persistence.ts](../src/app/features/workbench/state/workbench/workbench.persistence.ts)                                                                                                                                               |
| Persisted widget state | Per-user widget-owned state snapshots keyed by app, workspace, widget instance, and widget-local state key          | [widget-state.service.ts](../../../libs/shared-state/src/lib/widget-state.service.ts), [persisted-widget-state.ts](../../../libs/shared-state/src/lib/persisted-widget-state.ts), [widget-state.store.ts](../src/app/core/state/widget-state.store.ts), [widget-state.persistence.ts](../src/app/core/state/widget-state.persistence.ts) |
| Grid view state        | Grid view and column definition snapshots stored as persisted widget state slices                                   | [grid-state.controller.ts](../../../libs/widget-kit/grid/src/lib/state/grid-state.controller.ts), [grid-state.payload.ts](../../../libs/widget-kit/grid/src/lib/state/grid-state.payload.ts), [grid-state.keys.ts](../../../libs/widget-kit/grid/src/lib/state/grid-state.keys.ts)                                                       |
| App channels           | Per-user app private or shared colour channel selections                                                            | [app-channel.store.ts](../src/app/features/workbench/state/app-channel/app-channel.store.ts), [app-channel.persistence.ts](../src/app/features/workbench/state/app-channel/app-channel.persistence.ts)                                                                                                                                   |
| Host commands / lock   | Connected host bridge, app targets, navigation lock, and session lifetime                                           | [host-command.service.ts](../../../libs/interop/src/lib/host-command/host-command.service.ts), [showcase-host-bridge.ts](../src/app/core/host/showcase-host-bridge.ts), [navigation-lock.service.ts](../src/app/core/state/navigation-lock.service.ts)                                                                                   |
| Notifications          | Session-only notification history, unread count, and notification actions                                           | [notification-center.service.ts](../src/app/core/state/notification-center.service.ts), [notification.model.ts](../src/app/core/state/notification.model.ts)                                                                                                                                                                             |
| Host workspace seed    | Tabs, workspaces, and seed widget references (`WORKSPACE_TABS` is currently empty)                                  | [workbench.model.ts](../src/app/features/workbench/models/workbench.model.ts), [workspace-tabs.constants.ts](../src/app/features/workbench/constants/workspace-tabs.constants.ts)                                                                                                                                                        |
| Navigation routes      | App endpoint slugs and tab route paths                                                                              | [shell-routes.ts](../src/app/shell/utils/shell-routes.ts), [app.routes.ts](../src/app/app.routes.ts)                                                                                                                                                                                                                                     |
| Remote widget catalog  | Discovered widget metadata from manifest remotes                                                                    | [widget-catalog.ts](../src/app/core/federation/widget-catalog.ts), [widget-metadata.ts](../../../libs/shared-state/src/lib/widget-metadata.ts)                                                                                                                                                                                           |
| Host preferences       | Backend-persisted token library, color scheme, and density                                                          | [design-system-preferences.service.ts](../src/app/core/state/design-system-preferences.service.ts), [design-system-preferences.ts](../src/app/core/state/design-system-preferences.ts)                                                                                                                                                   |
| Authentication         | OAuth session, user profile, role, capabilities, groups, and effective access                                       | [auth.service.ts](../src/app/core/state/auth.service.ts), [oauth-api.ts](../src/app/core/backend/oauth-api.ts), [access.service.ts](../src/app/core/state/access.service.ts)                                                                                                                                                             |
| Shared runtime         | Active token library, color scheme, density, tokens, and icons                                                      | [design-system.service.ts](../../../libs/design-system/ui/src/lib/core/design-system.service.ts)                                                                                                                                                                                                                                         |
| Widget instance        | Simple drafts, transient controls, and temporary status; complex widget state uses a component-provided state store | Each widget component under `apps/widgets/<widget-name>`, with complex state in `src/app/state/<name>.store.ts` such as [core-filter.store.ts](../../../apps/widgets/core-filter/src/app/state/core-filter.store.ts)                                                                                                                     |
| Cross-remote contract  | Host inputs, app identity, widget identity, metadata, and actions                                                   | [widget-contract.ts](../../../libs/shared-state/src/lib/widget-contract.ts), [widget-metadata.ts](../../../libs/shared-state/src/lib/widget-metadata.ts)                                                                                                                                                                                 |
| Cross-remote state     | Host-supplied non-persisted widget seed state keyed by widget instance                                              | [shared-state.service.ts](../../../libs/shared-state/src/lib/shared-state.service.ts), [widget-state.ts](../../../libs/shared-state/src/lib/widget-state.ts)                                                                                                                                                                             |
| Cross-remote messaging | App channel selections, typed message catalog, and widget pub/sub routing                                           | [interop.service.ts](../../../libs/interop/src/lib/runtime/interop.service.ts), [message-catalog.ts](../../../libs/interop/src/lib/messages/message-catalog.ts), [channel.model.ts](../../../libs/interop/src/lib/channels/channel.model.ts)                                                                                             |

Shared singleton wiring for `DsDesignSystemService`, `SharedStateService`, `WidgetStateService`, `InteropService`, `HostCommandService`, `@widget-kit/grid`, `ag-grid-angular`, and `ag-grid-community` lives in [tools/module-federation/shared.ts](../../../tools/module-federation/shared.ts); see [module-federation.md](./module-federation.md) for the shared runtime configuration.

## File placement

The `state/` folder convention and ownership classification rules are defined in the state-management skill.
Showcase-specific placement:

Shell navigation state lives in the route-provided `ShellNavigationStore`, shell UI controls live in `shell.ts`, workspace page UI state lives in `workspace-page.ts`, and workspace widget instances live in the route-provided `WorkbenchStore`.
Workspace metadata overrides live in the route-provided `WorkspaceMetadataStore`, selected workspace IDs live in the route-provided `WorkspaceSelectionStore`, and the workspace sidebar collapse and width state live in the route-provided `WorkspaceSidebarStore`.
The route-provided `ShowcaseHostBridge` connects to `HostCommandService` for the shell session, and the root `NavigationLockService` and `NotificationCenterService` reset on logout.
The root `WidgetStateStore` connects persistence to the shared `WidgetStateService`, loads snapshots through `/api/me/widget-state`, and resets or prunes them when the session ends or a widget is removed.
Persisted widget snapshots live in `@shared-state/shared-state`; widget-specific state types, defaults, parsers, schema versions, and keys live inside each widget remote.
Per-user app channel selections live in the route-provided `AppChannelStore`, which syncs runtime routing into `InteropService`.
`ShellNavigationStore` syncs open and active tabs with the browser URL through `parseShellRoute()` and `routePathForTab()`, and the single wildcard route keeps the shell alive so app tabs survive navigation.
`WORKSPACE_TABS` is currently empty, so the shell starts on the Apps tab and app tabs are created from app cards.
Opening a built-in app ensures its configured widget types per workspace through `WorkbenchStore.ensureWidgetFromDefinition()` once catalog metadata is available, so app tab widgets share the route-scoped store.
The route-provided `UserAppsStore` keeps favourites and created apps for the workbench session and loads them from the backend on reload.
Extract shell state to `features/workbench/state/workbench/workbench.store.ts` when another component or route needs to read or update it.
See [workspace-widgets.md](./workspace-widgets.md) for the widget grid and metadata state flow.

## Widget contract

The shared contract shape and generic `WidgetStateSeed<TState>` and `WidgetStateSnapshot` contracts are owned by `@shared-state/shared-state`; see [widget-contract.md](../../../libs/shared-state/docs/widget-contract.md), [widget-state.md](../../../libs/shared-state/docs/widget-state.md), and [widget-state-persistence.md](../../../libs/shared-state/docs/widget-state-persistence.md).
Widget messaging, app channels, and host commands are owned by `@interop/interop`; see [channels-and-messaging.md](../../../libs/interop/docs/channels-and-messaging.md), [message-catalog.md](../../../libs/interop/docs/message-catalog.md), and [host-commands.md](../../../libs/interop/docs/host-commands.md).
Showcase-specific wiring:

- `HostCommandService` is the generic host command transport; `ShowcaseHostBridge` registers the host handler and connects shell navigation, the navigation lock, and notifications to any widget.
- [remote-widget.ts](../src/app/features/workbench/components/remote-widget/remote-widget.ts) passes the shared host contract as the single `host` input with `appId` from `appIdForTabId(tab.id)`, `widgetId` from `metadata.uuid`, `workspaceId`, the frame chrome fields from widget instance metadata and layout, `manageable`, and the `onAction` callback.
- The host passes instance `metadata.name` and `metadata.description` as `title` and `subtitle`, and widget type metadata comes from each remote's `./Metadata` expose through [widget-catalog.ts](../src/app/core/federation/widget-catalog.ts).
- [shell.ts](../src/app/shell/shell.ts) calls `createMockWidgetStates(WORKSPACE_TABS)` from `@testing-utils/testing-utils` and seeds the non-persisted host state into `SharedStateService`; `WORKSPACE_TABS` is currently empty, so no seed state is applied at present.
- Fixtures, when added, stay in [testing-utils mock-data](../../../libs/testing-utils/src/lib/mock-data/) as opaque `WidgetStateSeed` payloads, and each widget owns its state interfaces, defaults, parsers, and type guards under its own `src/app/models/` and `src/app/constants/`.
- Widgets read persisted state with `PersistedWidgetState<TState>` using keys from `widgetStateKey({ appId, workspaceId, widgetId, key })` and `widgetHostIdentity(this.host)`; the helper resolves valid saved state first, then the widget fallback, which may include `SharedStateService` seed state.
- Grid widgets key snapshots with `gridStateKey({ appId, workspaceId, widgetId, gridId })` from `@widget-kit/grid`, read sanitized initial state through `WidgetStateService.stateFor()`, and pass `initialState` to AG Grid; showcase itself never touches AG Grid types, so the host contract stays generic.
- `receive-message` persists its selected subscriptions and received message history, `core-filter` persists active filters, and `core-grid` persists grid view state and column definitions through the generic widget state store.

## Remote loading state

Remote widget component loading and widget catalog metadata discovery both use `resource()` with retry and failure handling; the loading flow and failure behavior are documented in [module-federation.md](./module-federation.md) under Workbench loading.
Widget remotes also use `resource()` for their own async loading state instead of `rxResource()` because Module Federation does not share the internal Angular `rxjs-interop` chunks; host code may continue using `rxResource()`.

## State lifetime

Open tabs and workspace grids stay mounted and hidden, so widget local state and channel subscriptions survive tab and workspace switches and reset on tab close or reload; persisted widget state restores on reload and when a widget mounts again; the keep-alive behavior is documented in [workspace-widgets.md](./workspace-widgets.md) and [app-channels.md](./app-channels.md).
Widgets with substantial local state provide a component-scoped state store in the widget component's `providers` array, so each placement gets an isolated store that is destroyed with the component, as described in [ADR 0010](../../../docs/adr/0010-state-management-persistence-and-debugging.md).
A widget's state files live directly under `src/app/state/` unless the widget owns multiple independent state domains, as standardized in [ADR 0007](../../../docs/adr/0007-widget-remote-structure-generator-and-tests.md).
Route-provided stores live for the shell route session: `WorkbenchStore`, `WorkspaceMetadataStore`, and `AppChannelStore` load from the backend and save edits, while `WorkspaceSidebarStore`, `WorkspaceSelectionStore`, `ShellNavigationStore`, and `ShowcaseHostBridge` keep session state until reload or logout.
Widget state is loaded by `WidgetStateStore` from `/api/me/widget-state` during session initialization, before workspace widgets mount, and is saved per widget placement through the shared `WidgetStateService`.
Widget state snapshots survive reloads, isolate multiple placements of the same widget across apps, workspaces, and widget UUIDs, and are pruned for a placement when that widget is removed.
`WorkspacePage` uses `linkedSignal()` for the selected workspace ID so it resets when the tab input changes, and dialogs use `linkedSignal()` to reset form state when their open state or source changes.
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
        Stores["Route and root stores<br/>AuthService, WorkbenchStore, WidgetStateStore,<br/>UserAppsStore, WorkspaceMetadataStore, AppChannelStore"]
        Facades["Persistence facades<br/>OAuthApi, WidgetStatePersistence,<br/>UserAppsPersistence, ..."]
        Interceptor["apiBaseUrlInterceptor<br/>/api URL rewrite + cookie or bearer auth"]
        WidgetState["WidgetStateService<br/>(shared singleton)"]
        Widget["Widget remote<br/>PersistedWidgetState or GridStateController"]
        Seed["SharedStateService<br/>non-persisted host seed"]
    end

    Proxy["dev proxy proxy.local.config.cjs<br/>local development only"]
    Backend["local-backend :4400<br/>oauth-routes + user-routes + normalizers"]
    StateFile["tmp/local-backend/state.json"]
    MockServices["Domain mock services<br/>order, instrument, user-directory"]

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

Persisted showcase state is stored per user in [tools/local-backend](../../../tools/local-backend/docs/local-backend.md), which owns the `/api/me/*` endpoints, capability checks, state file, and session cookies.
The client calls relative `/api` endpoints through `HttpClient`; [proxy.local.config.cjs](../proxy.local.config.cjs) proxies `/api` to the backend on port `4400` during local development, and endpoint and storage details live in [local-backend.md](../../../tools/local-backend/docs/local-backend.md).
Showcase client persistence owners:

- [oauth-api.ts](../src/app/core/backend/oauth-api.ts) and [auth.service.ts](../src/app/core/state/auth.service.ts) handle session validation, sign-in, logout, and access; see [auth-and-access.md](./auth-and-access.md).
- [design-system-preferences.ts](../src/app/core/state/design-system-preferences.ts) validates preference payloads, and [design-system-preferences.service.ts](../src/app/core/state/design-system-preferences.service.ts) applies them to `DsDesignSystemService` and queues `PUT /api/me/preferences` writes.
- [user-apps.persistence.ts](../src/app/features/apps/state/user-apps.persistence.ts) validates and serializes user app snapshots, while [user-apps.store.ts](../src/app/features/apps/state/user-apps.store.ts) loads through `resource()` and saves through intent methods.
- [workbench.persistence.ts](../src/app/features/workbench/state/workbench/workbench.persistence.ts) validates and serializes workspace widgets through Observables, while [workbench.store.ts](../src/app/features/workbench/state/workbench/workbench.store.ts) loads through `rxResource()`, overlays local edits, and debounces and serializes saves with RxJS operators; [widget-layout.ts](../src/app/features/workbench/state/workbench/widget-layout.ts) contains pure layout helpers.
- [workspace-metadata.persistence.ts](../src/app/features/workbench/state/workspace-metadata/workspace-metadata.persistence.ts) validates and serializes workspace metadata, while [workspace-metadata.store.ts](../src/app/features/workbench/state/workspace-metadata/workspace-metadata.store.ts) loads through `resource()` and merges overrides over tab workspaces.
- [app-channel.persistence.ts](../src/app/features/workbench/state/app-channel/app-channel.persistence.ts) uses the shared channel map helpers, while [app-channel.store.ts](../src/app/features/workbench/state/app-channel/app-channel.store.ts) loads through `resource()`, saves through intent methods, and syncs selections into `InteropService`.
- [widget-state.persistence.ts](../src/app/core/state/widget-state.persistence.ts) reads and writes `GET` and `PUT /api/me/widget-state`, while [widget-state.store.ts](../src/app/core/state/widget-state.store.ts) connects `WidgetStateService`, loads during session initialization, debounces and serializes writes, reports load and save errors, resets on logout, and prunes snapshots with `removeWidget()` when a workspace widget is removed.
- Widget-owned state schemas, defaults, parsers, and keys live in each remote; `@widget-kit/grid` owns grid payload parsing and `GridStateController` over the generic `WidgetStateService`.

`AuthService` awaits `WidgetStateStore.load()` after preferences during session validation and OAuth callback completion, so saved widget state is hydrated before shell widgets mount.
`AuthService.logout()` revokes the session, clears shared widget seed states, resets app channel assignments, resets widget state through `WidgetStateStore.reset()`, resets the navigation lock, clears notification history and design system preferences, and starts authorization again.
Standalone remote previews do not share host preferences or backend sessions and start from their bootstrap `provideDesignSystem()` defaults.

## Debugging state

Use the Angular DevTools workflow and `debugName` rules from the state-management skill; showcase-specific debugging entry points:

- In the Components tab, select `AppShell`, `WorkspacePage`, or a widget component and open **Show Signal Graph** to inspect signals, computeds, linked signals, effects, and resources.
  Component-provided widget stores such as `CoreFilterStore`, `CoreGridStore`, and `ReceiveMessageStore` appear under the selected widget component in the Components and Injector Tree tabs.
- In the Injector Tree tab, root providers include `AuthService`, `AccessService`, `SharedStateService`, `WidgetStateService`, `WidgetStateStore`, `InteropService`, `DsDesignSystemService`, and `DesignSystemPreferencesService`, while the route injector provides `WorkbenchStore`, `WorkspaceMetadataStore`, `WorkspaceSidebarStore`, `AppChannelStore`, and `UserAppsStore`; use the provider log button to get an instance in the console.
- In development mode, [AppShell](../src/app/shell/shell.ts) installs a console bridge through [debug-bridge.ts](../src/app/shell/utils/debug-bridge.ts) on `globalThis.__showcase`.
  The bridge exposes `auth`, `access`, `workbench`, `userApps`, `sharedState`, `channels`, `catalog`, `designSystem`, `preferences`, `widgetState`, `hostBridge`, `navigationLock`, and `notifications` and is removed when the shell is destroyed.
  Example console calls: `__showcase.auth.status()`, `__showcase.workbench.workspaceWidgets()`, `__showcase.userApps.favouriteAppIds()`, `__showcase.sharedState.readWidgetState({ workspaceId, widgetId })`, `__showcase.channels.channelKeyForApp("builtin:interopability-test")`, `__showcase.widgetState.loaded()`, `__showcase.widgetState.saveError()`, `__showcase.catalog.failures()`, `__showcase.designSystem.colorScheme()`, `__showcase.navigationLock.locked()`, and `__showcase.notifications.unreadCount()`.
  Treat intent methods as the action log: set breakpoints or logpoints on `WorkbenchStore.addWidget`, `updateWidget`, `removeWidget`, `updateLayout`, `WorkspaceMetadataStore.updateWorkspaceMetadata`, `WorkspaceSidebarStore.setCollapsed`, `setWidth`, `toggleCollapsed`, `WorkspaceSelectionStore.selectWorkspace`, `ShellNavigationStore.selectTab`, `closeTab`, `openApp`, `applyRoute`, `ShowcaseHostBridge.execute`, `NavigationLockService.setLocked`, `NotificationCenterService.push`, `markRead`, `markAllRead`, `AppChannelStore.setAppChannel`, `UserAppsStore.toggleFavourite`, `createApp`, `removeCreatedApp`, `SharedStateService.setWidgetState`, `seedWidgetStates`, `clearWidgetState`, `WidgetStateStore.load`, `removeWidget`, `reset`, `WidgetStateService.update`, `removeState`, `removeWidgetStates`, `hydrate`, `replace`, `reset`, `reportSaveError`, `PersistedWidgetState.set`, `update`, `reset`, `InteropService.publish`, `setAppChannel`, `replaceAppChannels`, `resetAppChannels`, `WidgetCatalog.reload`, `DesignSystemPreferencesService.setTheme`, `setColorScheme`, `setDensity`, and `OAuthApi.authorize`, `exchangeCode`, `revokeSession`.
- Backend state can be inspected in `tmp/local-backend/state.json` or through the `/api/me/*` and `/api/oauth/session` endpoints while signed in; delete the file and restart the backend to reset stored state.

Showcase stores, `SharedStateService`, `WidgetStateService`, `PersistedWidgetState`, `InteropService`, `DsDesignSystemService`, the shell, dialogs, menus, and widget components assign `debugName` to their reactive state.
Any NgRx exception would need to be recorded here and in the state-management skill, as described in [state-patterns.md](../../../.agents/skills/state-management/references/state-patterns.md).

The repository agent skill for these conventions is [state-management](../../../.agents/skills/state-management/SKILL.md), with implementation patterns in [state-patterns.md](../../../.agents/skills/state-management/references/state-patterns.md).
