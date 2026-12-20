# State Management

Showcase implements the state-management skill across the host, route-scoped feature stores, and Module Federation widget remotes.
This document is the showcase ownership and wiring map; general state rules, implementation patterns, and validation steps live in the `state-management` skill and its `state-patterns.md` reference.

## Ownership

| Owner                  | State                                                                              | Location                                                                                                                                                                                                                                         |
| ---------------------- | ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Host shell             | Open and active tabs, shell notice, top-bar controls                               | [shell-navigation.store.ts](../src/app/shell/state/shell-navigation.store.ts), [shell.ts](../src/app/shell/shell.ts), [shell-routes.ts](../src/app/shell/utils/shell-routes.ts)                                                                  |
| Workspace page         | Selected workspace, workspace notice, widget menu open state, and editor states    | [workspace-selection.store.ts](../src/app/features/workbench/state/workspace-selection/workspace-selection.store.ts), [workspace-page.ts](../src/app/features/workbench/workspace-page.ts)                                                       |
| Workspace sidebar      | Collapsed state and adjusted width for the workspace sidebar                       | [workspace-sidebar.store.ts](../src/app/features/workbench/state/workspace-sidebar/workspace-sidebar.store.ts)                                                                                                                                   |
| Workspace metadata     | Per-user workspace name, icon, description, and badge overrides                    | [workspace-metadata.store.ts](../src/app/features/workbench/state/workspace-metadata/workspace-metadata.store.ts), [workspace-metadata.persistence.ts](../src/app/features/workbench/state/workspace-metadata/workspace-metadata.persistence.ts) |
| App directory          | Search query, category, and tag filters over built-in apps                         | [apps-directory.ts](../src/app/features/apps/apps-directory.ts)                                                                                                                                                                                  |
| User app preferences   | Favourite app IDs and created apps persisted per user                              | [user-apps.store.ts](../src/app/features/apps/state/user-apps.store.ts), [user-apps.persistence.ts](../src/app/features/apps/state/user-apps.persistence.ts)                                                                                     |
| Workspace widgets      | Widget instance metadata, placement, and size keyed by workspace                   | [workbench.store.ts](../src/app/features/workbench/state/workbench/workbench.store.ts), [workbench.persistence.ts](../src/app/features/workbench/state/workbench/workbench.persistence.ts)                                                       |
| App channels           | Per-user app private or shared colour channel selections                           | [app-channel.store.ts](../src/app/features/workbench/state/app-channel/app-channel.store.ts), [app-channel.persistence.ts](../src/app/features/workbench/state/app-channel/app-channel.persistence.ts)                                           |
| Host commands / lock   | Connected host bridge, app targets, navigation lock, and session lifetime          | [host-command.service.ts](../../../libs/shared-state/src/lib/host-command.service.ts), [showcase-host-bridge.ts](../src/app/core/host/showcase-host-bridge.ts), [navigation-lock.service.ts](../src/app/core/state/navigation-lock.service.ts)   |
| Notifications          | Session-only notification history, unread count, and notification actions          | [notification-center.service.ts](../src/app/core/state/notification-center.service.ts), [notification.model.ts](../src/app/core/state/notification.model.ts)                                                                                     |
| Host workspace seed    | Tabs, workspaces, and seed widget references (`WORKSPACE_TABS` is currently empty) | [workbench.model.ts](../src/app/features/workbench/models/workbench.model.ts), [workspace-tabs.constants.ts](../src/app/features/workbench/constants/workspace-tabs.constants.ts)                                                                |
| Navigation routes      | App endpoint slugs and tab route paths                                             | [shell-routes.ts](../src/app/shell/utils/shell-routes.ts), [app.routes.ts](../src/app/app.routes.ts)                                                                                                                                             |
| Remote widget catalog  | Discovered widget metadata from manifest remotes                                   | [widget-catalog.ts](../src/app/core/federation/widget-catalog.ts), [widget-metadata.ts](../../../libs/shared-state/src/lib/widget-metadata.ts)                                                                                                   |
| Host preferences       | Backend-persisted token library, color scheme, and density                         | [design-system-preferences.service.ts](../src/app/core/state/design-system-preferences.service.ts), [design-system-preferences.ts](../src/app/core/state/design-system-preferences.ts)                                                           |
| Authentication         | OAuth session, user profile, role, capabilities, groups, and effective access      | [auth.service.ts](../src/app/core/state/auth.service.ts), [oauth-api.ts](../src/app/core/backend/oauth-api.ts), [access.service.ts](../src/app/core/state/access.service.ts)                                                                     |
| Shared runtime         | Active token library, color scheme, density, tokens, and icons                     | [design-system.service.ts](../../../libs/design-system/ui/src/lib/core/design-system.service.ts)                                                                                                                                                 |
| Widget instance        | Form drafts, filters, overrides, and temporary status while mounted                | Each widget component under `apps/widgets/<widget-name>`                                                                                                                                                                                         |
| Cross-remote contract  | Host inputs, app identity, widget identity, metadata, and actions                  | [widget-contract.ts](../../../libs/shared-state/src/lib/widget-contract.ts), [widget-metadata.ts](../../../libs/shared-state/src/lib/widget-metadata.ts)                                                                                         |
| Cross-remote state     | Host-supplied widget state keyed by widget instance                                | [shared-state.service.ts](../../../libs/shared-state/src/lib/shared-state.service.ts), [widget-state.ts](../../../libs/shared-state/src/lib/widget-state.ts)                                                                                     |
| Cross-remote messaging | App channel selections and typed widget pub/sub routing                            | [widget-channel.service.ts](../../../libs/shared-state/src/lib/widget-channel.service.ts), [widget-channel.model.ts](../../../libs/shared-state/src/lib/widget-channel.model.ts)                                                                 |

Shared singleton wiring for `DsDesignSystemService`, `SharedStateService`, `WidgetChannelService`, and `HostCommandService` lives in [tools/module-federation/shared.ts](../../../tools/module-federation/shared.ts); see [module-federation.md](./module-federation.md) for the shared runtime configuration.

## File placement

The `state/` folder convention and ownership classification rules are defined in the state-management skill.
Showcase-specific placement:

Shell navigation state lives in the route-provided `ShellNavigationStore`, shell UI controls live in `shell.ts`, workspace page UI state lives in `workspace-page.ts`, and workspace widget instances live in the route-provided `WorkbenchStore`.
Workspace metadata overrides live in the route-provided `WorkspaceMetadataStore`, selected workspace IDs live in the route-provided `WorkspaceSelectionStore`, and the workspace sidebar collapse and width state live in the route-provided `WorkspaceSidebarStore`.
The route-provided `ShowcaseHostBridge` connects to `HostCommandService` for the shell session, and the root `NavigationLockService` and `NotificationCenterService` reset on logout.
Per-user app channel selections live in the route-provided `AppChannelStore`, which syncs runtime routing into `WidgetChannelService`.
`ShellNavigationStore` syncs open and active tabs with the browser URL through `parseShellRoute()` and `routePathForTab()`, and the single wildcard route keeps the shell alive so app tabs survive navigation.
`WORKSPACE_TABS` is currently empty, so the shell starts on the Apps tab and app tabs are created from app cards.
Opening a built-in app ensures its configured widget types per workspace through `WorkbenchStore.ensureWidgetFromDefinition()` once catalog metadata is available, so app tab widgets share the route-scoped store.
The route-provided `UserAppsStore` keeps favourites and created apps for the workbench session and loads them from the backend on reload.
Extract shell state to `features/workbench/state/workbench/workbench.store.ts` when another component or route needs to read or update it.
See [workspace-widgets.md](./workspace-widgets.md) for the widget grid and metadata state flow.

## Widget contract

The shared contract shape, generic `WidgetStateSnapshot<TState>`, and widget messaging are owned by `@shared-state/shared-state`; see [widget-contract.md](../../../libs/shared-state/docs/widget-contract.md), [widget-state.md](../../../libs/shared-state/docs/widget-state.md), and [widget-channels.md](../../../libs/shared-state/docs/widget-channels.md).
Showcase-specific wiring:

- `HostCommandService` is the generic host command transport; `ShowcaseHostBridge` registers the host handler and connects shell navigation, the navigation lock, and notifications to any widget.
- [remote-widget.ts](../src/app/features/workbench/components/remote-widget/remote-widget.ts) passes `appId` from `appIdForTabId(tab.id)`, `widgetId` from `metadata.uuid`, `workspaceId`, the frame chrome inputs from widget instance metadata and layout, `manageable`, and the `onAction` callback.
- The host passes instance `metadata.name` and `metadata.description` as `title` and `subtitle`, and widget type metadata comes from each remote's `./Metadata` expose through [widget-catalog.ts](../src/app/core/federation/widget-catalog.ts).
- [shell.ts](../src/app/shell/shell.ts) calls `createMockWidgetStates(WORKSPACE_TABS)` from `@testing-utils/testing-utils`; because `WORKSPACE_TABS` is empty and the mock state map in [widget-state.mock.ts](../../../libs/testing-utils/src/lib/mock-data/widget-state.mock.ts) is empty, no state is seeded currently.
- Fixtures, when added, stay in [testing-utils mock-data](../../../libs/testing-utils/src/lib/mock-data/) as opaque payloads, and each widget owns its state interfaces, defaults, and type guards under its own `src/app/models/` and `src/app/constants/`.
- Widgets read instance state with `selectWidgetState<TState>(widgetId, workspaceId)` and fall back to their own defaults; standalone remote previews use `appId`, `widgetId`, and `workspaceId` of `"preview"` in each `src/remote/remote-shell.ts`.
- [workspace-grid.ts](../src/app/features/workbench/components/workspace-grid/workspace-grid.ts) maps frame `edit` and `remove` actions to its `editWidget` and `removeWidget` outputs, and forwards `notify` actions to [workspace-page.ts](../src/app/features/workbench/workspace-page.ts), which sets the workspace notice.

The messaging widgets keep drafts, selected subscription types, received messages, and log entries in local signals, and `send-message` emits a `notify` action after publishing.

## Remote loading state

Remote widget component loading and widget catalog metadata discovery both use `resource()` with retry and failure handling; the loading flow and failure behavior are documented in [module-federation.md](./module-federation.md) under Workbench loading.

## State lifetime

Open tabs and workspace grids stay mounted and hidden, so widget local state and channel subscriptions survive tab and workspace switches and reset on tab close or reload; the keep-alive behavior is documented in [workspace-widgets.md](./workspace-widgets.md) and [app-channels.md](./app-channels.md).
Route-provided stores live for the shell route session: `WorkbenchStore`, `WorkspaceMetadataStore`, and `AppChannelStore` load from the backend and save edits, while `WorkspaceSidebarStore`, `WorkspaceSelectionStore`, `ShellNavigationStore`, and `ShowcaseHostBridge` keep session state until reload or logout.
`WorkspacePage` uses `linkedSignal()` for the selected workspace ID so it resets when the tab input changes, and dialogs use `linkedSignal()` to reset form state when their open state or source changes.
`SharedStateService` keys host state by `widgetId` and `workspaceId` in the shared singleton rather than keeping a hidden long-lived copy in the remote; server data should be loaded through a shared repository or `rxResource()` layer before seeding shared state.

## Backend persistence

Persisted showcase state is stored per user in [tools/local-backend](../../../tools/local-backend/docs/local-backend.md), which owns the `/api/me/*` endpoints, capability checks, state file, and session cookies.
The client calls relative `/api` endpoints through `HttpClient`; [proxy.local.config.cjs](../proxy.local.config.cjs) proxies `/api` to the backend on port `4400` during local development, and endpoint and storage details live in [local-backend.md](../../../tools/local-backend/docs/local-backend.md).
Showcase client persistence owners:

- [oauth-api.ts](../src/app/core/backend/oauth-api.ts) and [auth.service.ts](../src/app/core/state/auth.service.ts) handle session validation, sign-in, logout, and access; see [auth-and-access.md](./auth-and-access.md).
- [design-system-preferences.ts](../src/app/core/state/design-system-preferences.ts) validates preference payloads, and [design-system-preferences.service.ts](../src/app/core/state/design-system-preferences.service.ts) applies them to `DsDesignSystemService` and queues `PUT /api/me/preferences` writes.
- [user-apps.persistence.ts](../src/app/features/apps/state/user-apps.persistence.ts) validates and serializes user app snapshots, while [user-apps.store.ts](../src/app/features/apps/state/user-apps.store.ts) loads through `resource()` and saves through intent methods.
- [workbench.persistence.ts](../src/app/features/workbench/state/workbench/workbench.persistence.ts) validates and serializes workspace widgets through Observables, while [workbench.store.ts](../src/app/features/workbench/state/workbench/workbench.store.ts) loads through `rxResource()`, overlays local edits, and debounces and serializes saves with RxJS operators; [widget-layout.ts](../src/app/features/workbench/state/workbench/widget-layout.ts) contains pure layout helpers.
- [workspace-metadata.persistence.ts](../src/app/features/workbench/state/workspace-metadata/workspace-metadata.persistence.ts) validates and serializes workspace metadata, while [workspace-metadata.store.ts](../src/app/features/workbench/state/workspace-metadata/workspace-metadata.store.ts) loads through `resource()` and merges overrides over tab workspaces.
- [app-channel.persistence.ts](../src/app/features/workbench/state/app-channel/app-channel.persistence.ts) validates and serializes app channel selections, while [app-channel.store.ts](../src/app/features/workbench/state/app-channel/app-channel.store.ts) loads through `resource()`, saves through intent methods, and syncs selections into `WidgetChannelService`.

`AuthService.logout()` revokes the session, clears shared widget states, resets app channel assignments, resets the navigation lock, clears notification history and design system preferences, and starts authorization again.
Standalone remote previews do not share host preferences or backend sessions and start from their bootstrap `provideDesignSystem()` defaults.

## Debugging state

Use the Angular DevTools workflow and `debugName` rules from the state-management skill; showcase-specific debugging entry points:

- In the Components tab, select `AppShell`, `WorkspacePage`, or a widget component and open **Show Signal Graph** to inspect signals, computeds, linked signals, effects, and resources.
- In the Injector Tree tab, root providers include `AuthService`, `AccessService`, `SharedStateService`, `WidgetChannelService`, `WidgetCatalog`, `DsDesignSystemService`, and `DesignSystemPreferencesService`, while the route injector provides `WorkbenchStore`, `WorkspaceMetadataStore`, `WorkspaceSidebarStore`, `AppChannelStore`, and `UserAppsStore`; use the provider log button to get an instance in the console.
- In development mode, [AppShell](../src/app/shell/shell.ts) installs a console bridge through [debug-bridge.ts](../src/app/shell/utils/debug-bridge.ts) on `globalThis.__showcase`.
  The bridge exposes `auth`, `access`, `workbench`, `userApps`, `sharedState`, `channels`, `catalog`, `designSystem`, `preferences`, `hostBridge`, `navigationLock`, and `notifications` and is removed when the shell is destroyed.
  Example console calls: `__showcase.auth.status()`, `__showcase.workbench.workspaceWidgets()`, `__showcase.userApps.favouriteAppIds()`, `__showcase.sharedState.readWidgetState({ workspaceId, widgetId })`, `__showcase.channels.channelKeyForApp("builtin:interopability-test")`, `__showcase.catalog.failures()`, `__showcase.designSystem.colorScheme()`, `__showcase.navigationLock.locked()`, and `__showcase.notifications.unreadCount()`.
  Treat intent methods as the action log: set breakpoints or logpoints on `WorkbenchStore.addWidget`, `updateWidget`, `removeWidget`, `updateLayout`, `WorkspaceMetadataStore.updateWorkspaceMetadata`, `WorkspaceSidebarStore.setCollapsed`, `setWidth`, `toggleCollapsed`, `WorkspaceSelectionStore.selectWorkspace`, `ShellNavigationStore.selectTab`, `closeTab`, `openApp`, `applyRoute`, `ShowcaseHostBridge.execute`, `NavigationLockService.setLocked`, `NotificationCenterService.push`, `markRead`, `markAllRead`, `AppChannelStore.setAppChannel`, `UserAppsStore.toggleFavourite`, `createApp`, `removeCreatedApp`, `SharedStateService.setWidgetState`, `seedWidgetStates`, `clearWidgetState`, `WidgetChannelService.publish`, `setAppChannel`, `replaceAppChannels`, `resetAppChannels`, `WidgetCatalog.reload`, `DesignSystemPreferencesService.setTheme`, `setColorScheme`, `setDensity`, and `OAuthApi.authorize`, `exchangeCode`, `revokeSession`.
- Backend state can be inspected in `tmp/local-backend/state.json` or through the `/api/me/*` and `/api/oauth/session` endpoints while signed in; delete the file and restart the backend to reset stored state.

Showcase stores, `SharedStateService`, `DsDesignSystemService`, the shell, dialogs, menus, and widget components assign `debugName` to their reactive state.
Any NgRx exception would need to be recorded here and in the state-management skill, as described in [state-patterns.md](../../../.agents/skills/state-management/references/state-patterns.md).

The repository agent skill for these conventions is [state-management](../../../.agents/skills/state-management/SKILL.md), with implementation patterns in [state-patterns.md](../../../.agents/skills/state-management/references/state-patterns.md).
