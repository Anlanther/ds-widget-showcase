# State Management

Showcase keeps state with the owner that needs it and uses signals for reactive local state.
There is no global application store, NgRx Store, or NgRx SignalStore.
State that crosses the host and remote boundary uses typed contracts or shared singleton services.
Persisted state is stored in the local backend and loaded through `HttpClient`, not `localStorage`.

## Ownership

| Owner                  | State                                                                           | Location                                                                                                                                                                                                                                         |
| ---------------------- | ------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Host shell             | Open and active tabs, shell notice, top-bar controls                            | [shell.ts](../src/app/shell/shell.ts), [shell-routes.ts](../src/app/shell/utils/shell-routes.ts)                                                                                                                                                 |
| Workspace page         | Selected workspace, workspace notice, widget menu open state, and editor states | [workspace-page.ts](../src/app/features/workbench/workspace-page.ts)                                                                                                                                                                             |
| Workspace sidebar      | Collapsed state and adjusted width for the workspace sidebar                    | [workspace-sidebar.store.ts](../src/app/features/workbench/state/workspace-sidebar/workspace-sidebar.store.ts)                                                                                                                                   |
| Workspace metadata     | Per-user workspace name, icon, description, and badge overrides                 | [workspace-metadata.store.ts](../src/app/features/workbench/state/workspace-metadata/workspace-metadata.store.ts), [workspace-metadata.persistence.ts](../src/app/features/workbench/state/workspace-metadata/workspace-metadata.persistence.ts) |
| App directory          | Search query, category, and tag filters over built-in apps                      | [apps-directory.ts](../src/app/features/apps/apps-directory.ts)                                                                                                                                                                                  |
| User app preferences   | Favourite app IDs and created apps persisted per user                           | [user-apps.store.ts](../src/app/features/apps/state/user-apps.store.ts), [user-apps.persistence.ts](../src/app/features/apps/state/user-apps.persistence.ts)                                                                                     |
| Workspace widgets      | Widget instance metadata, placement, and size keyed by workspace                | [workbench.store.ts](../src/app/features/workbench/state/workbench/workbench.store.ts), [workbench.persistence.ts](../src/app/features/workbench/state/workbench/workbench.persistence.ts)                                                       |
| App channels           | Per-user app private or shared colour channel selections                        | [app-channel.store.ts](../src/app/features/workbench/state/app-channel/app-channel.store.ts), [app-channel.persistence.ts](../src/app/features/workbench/state/app-channel/app-channel.persistence.ts)                                           |
| Host workspace seed    | Tabs, workspaces, and seed widget references                                    | [workbench.model.ts](../src/app/features/workbench/models/workbench.model.ts), [workspace-tabs.constants.ts](../src/app/features/workbench/constants/workspace-tabs.constants.ts)                                                                |
| Navigation routes      | App endpoint slugs and tab route paths                                          | [shell-routes.ts](../src/app/shell/utils/shell-routes.ts), [app.routes.ts](../src/app/app.routes.ts)                                                                                                                                             |
| Remote widget catalog  | Discovered widget metadata from manifest remotes                                | [widget-catalog.ts](../src/app/core/federation/widget-catalog.ts), [widget-metadata.ts](../../../libs/shared-state/src/lib/widget-metadata.ts)                                                                                                   |
| Host preferences       | Backend-persisted token library, color scheme, and density                      | [design-system-preferences.service.ts](../src/app/core/state/design-system-preferences.service.ts), [design-system-preferences.ts](../src/app/core/state/design-system-preferences.ts)                                                           |
| Authentication         | OAuth session, user profile, role, capabilities, groups, and effective access   | [auth.service.ts](../src/app/core/state/auth.service.ts), [oauth-api.ts](../src/app/core/backend/oauth-api.ts), [access.service.ts](../src/app/core/state/access.service.ts)                                                                     |
| Shared runtime         | Active token library, color scheme, density, tokens, and icons                  | [design-system.service.ts](../../../libs/design-system/ui/src/lib/core/design-system.service.ts)                                                                                                                                                 |
| Widget instance        | Form drafts, filters, overrides, and temporary status while mounted             | Each widget component under `apps/widgets/<widget-name>`                                                                                                                                                                                         |
| Cross-remote contract  | Host inputs, app identity, widget identity, metadata, and actions               | [widget-contract.ts](../../../libs/shared-state/src/lib/widget-contract.ts), [widget-metadata.ts](../../../libs/shared-state/src/lib/widget-metadata.ts)                                                                                         |
| Cross-remote state     | Host-supplied widget state keyed by widget instance                             | [shared-state.service.ts](../../../libs/shared-state/src/lib/shared-state.service.ts), [widget-state.ts](../../../libs/shared-state/src/lib/widget-state.ts)                                                                                     |
| Cross-remote messaging | App channel selections and typed widget pub/sub routing                         | [widget-channel.service.ts](../../../libs/shared-state/src/lib/widget-channel.service.ts), [widget-channel.model.ts](../../../libs/shared-state/src/lib/widget-channel.model.ts)                                                                 |

`DsDesignSystemService` is a shared singleton through [tools/module-federation/shared.ts](../../../tools/module-federation/shared.ts), so theme, color scheme, density, and token changes made in the host update every remote widget without extra providers.
The same file shares `@shared-state/shared-state`, so `SharedStateService` keeps one instance across the host and remotes.

Promote state from a component to a feature service only when sibling components need it and it should outlive the component.
Provide feature state on the route rather than in root when its lifetime should match a route.
Add a shared singleton to `libs/shared-state` and `createSharedConfig()` when remote widgets must read or write it.
`WidgetChannelService` already lives in `libs/shared-state` and is shared through `createSharedConfig()`, so widget pub/sub subscriptions use the same singleton across the host and every remote.

## File placement

- App-wide state services live in `src/app/core/state/`.
- Feature state shared by components lives in `src/app/features/<feature>/state/<domain>/<name>.store.ts`, grouped by state domain with related persistence and pure helper modules in the same subdirectory.
- Component-local view state stays in the component and does not get a folder.
- Non-state infrastructure, such as remote widget loading, lives in `services/`.
- Use `state/` as the folder name, not `store/`, because the project does not use NgRx stores.
- Do not create empty `state/` or `store/` folders before shared state exists.

Shell state lives in `shell.ts`, workspace page state lives in `workspace-page.ts`, and workspace widget instances live in the route-provided `WorkbenchStore`.
Workspace metadata overrides live in the route-provided `WorkspaceMetadataStore`, and the workspace sidebar collapse and width state live in the route-provided `WorkspaceSidebarStore`.
Per-user app channel selections live in the route-provided `AppChannelStore`, which syncs runtime routing into `WidgetChannelService`.
The shell syncs open and active tabs with the browser URL through `parseShellRoute()` and `routePathForTab()`, and the single wildcard route keeps the shell alive so app tabs survive navigation.
Opening a built-in app ensures its configured widget types through `WorkbenchStore.ensureWidgetFromDefinition()` once catalog metadata is available, so app tab widgets share the route-scoped store.
The route-provided `UserAppsStore` keeps favourites and created apps for the workbench session and loads them from the backend on reload.
Extract shell state to `features/workbench/state/workbench/workbench.store.ts` when another component or route needs to read or update it.
See [workspace-widgets.md](./workspace-widgets.md) for the widget grid and metadata state flow.

## Widget contract

[remote-widget.ts](../src/app/features/workbench/components/remote-widget/remote-widget.ts) passes the shared contract inputs to each remote widget.
Every widget receives `appId`, `widgetId`, `workspaceId`, the widget frame chrome inputs (`title`, `subtitle`, `icon`, `iconTone`, `badge`, `badgeVariant`, `tags`, `cols`, `rows`, and `manageable`), and an `onAction` callback input.
`appId` is the app channel identity from `appIdForTabId(tab.id)`; `widgetId` is the instance UUID used by `SharedStateService`.
The full contract is documented in [widget-contract.md](../../../libs/shared-state/docs/widget-contract.md).

Widget data and initial state are supplied through `SharedStateService` instead of a `preset` input.
[shell.ts](../src/app/shell/shell.ts) seeds that service in its constructor with `createMockWidgetStates(WORKSPACE_TABS)` from `@testing-utils/testing-utils` using each seed widget's `uuid` as `widgetId`.
Mock data fixtures live one file per widget remote in the `testing-utils` library under [mock-data](../../../libs/testing-utils/src/lib/mock-data/) when a widget needs host-seeded mock state, and `createMockWidgetStates()` resolves each configured widget instance by kind and preset as opaque payloads.
The generic `WidgetStateSnapshot<TState>` contract and shared state service live in [widget-state.ts](../../../libs/shared-state/src/lib/widget-state.ts); see [widget-state.md](../../../libs/shared-state/docs/widget-state.md).
Each widget owns its state interface, default state, and type guards under `apps/widgets/<widget-name>/src/app/models/` and `src/app/constants/`, keeping widget projects decoupled.

Widgets read their instance state with `selectWidgetState<TState>(widgetId, workspaceId)` and fall back to their own default state when the host has not seeded any.
The host passes instance `metadata.name` and `metadata.description` as the chrome `title` and `subtitle`, and passes `metadata.uuid` as `widgetId`.
Widget type metadata, including default names, descriptions, tags, categories, icons, and default sizes, is loaded at runtime from each remote's `./Metadata` expose by [widget-catalog.ts](../src/app/core/federation/widget-catalog.ts).
Widgets own their local view state and send host intents through `onAction` using `WidgetAction`.
[workspace-grid.ts](../src/app/features/workbench/components/workspace-grid/workspace-grid.ts) maps frame toolbar `edit` and `remove` actions to its `editWidget` and `removeWidget` outputs, and forwards `notify` actions to [workspace-page.ts](../src/app/features/workbench/workspace-page.ts), which maps them to the workspace notice.
The `send-message` widget emits a notification action after publishing a message on the app channel.
Local state such as message drafts, selected subscription types, received message lists, and logger entries stays inside each widget.

Widgets also declare `appId`, `widgetId`, and `workspaceId` so channel routing and state use the right identity.
The standalone remote preview passes `appId="preview"`, `widgetId="preview"`, and `workspaceId="preview"` in each `src/remote/remote-shell.ts` and uses the widget's own default state fallback.
Widgets subscribe and publish through `injectWidgetChannel()` from `@shared-state/shared-state`; see [widget-channels.md](../../../libs/shared-state/docs/widget-channels.md).

## Remote loading state

[remote-widget-loader.ts](../src/app/features/workbench/services/remote-widget-loader.ts) resolves the widget type to its discovered container, caches the `loadRemote` component promise per type, and removes failed entries so a retry can succeed.
[remote-widget.ts](../src/app/features/workbench/components/remote-widget/remote-widget.ts) models loading, resolved, and error states with `resource()`.
The template shows a loading status, renders the resolved component through `NgComponentOutlet`, and shows an alert with a retry action when loading fails.
[widget-catalog.ts](../src/app/core/federation/widget-catalog.ts) models metadata discovery with `resource()`, keeps per-remote failures, and exposes `reload()` for the floating widget menu retry action.

## State lifetime

The shell keeps every open workspace tab mounted and hidden, and each workspace page keeps every workspace grid mounted and hidden.
Switching tabs or workspaces therefore does not destroy widget components or reset their local signals.
Widget local state survives tab and workspace switches and resets when the app tab closes or the page reloads.
Hidden tabs and workspaces use `hidden` and `inert`, and `WorkspaceGrid` recalculates Gridster when a hidden grid becomes active.
Closing an app tab still destroys its workspace page and unsubscribes its widgets.
Workspace widget metadata, placement, and size live in the route-provided `WorkbenchStore`, load from the backend, and save back through `WorkbenchPersistence`, so grid edits survive tab switches and reloads.
App channel selections live in the route-provided `AppChannelStore` and save to the backend, so selections survive tab switches and reloads.
Use `linkedSignal()` when local state must reset in response to host state changes.
The messaging widgets keep drafts, selected subscription types, received messages, and log entries in local signals that live as long as their mounted workbench tab.

`SharedStateService` keys host state by `widgetId` and `workspaceId` in the shared singleton rather than keeping a hidden long-lived copy in the remote.
When data comes from the server, load it through a shared repository or `rxResource()` layer and pass it into `SharedStateService` instead of duplicating objects in inputs.

## Backend persistence

All persisted showcase state lives in the local mock backend in [tools/local-backend](../../../tools/local-backend/docs/local-backend.md) and is scoped to the authenticated user.
The client calls relative `/api` endpoints through `HttpClient`; [proxy.local.config.cjs](../proxy.local.config.cjs) proxies `/api` to the backend on port `4400` during local development.
The backend stores its data in `tmp/local-backend/state.json`, overridable with `LOCAL_BACKEND_STATE_FILE`, and writes atomically through a serialized write chain.
No application state is stored in `localStorage`.
`sessionStorage` only holds the pending PKCE OAuth request between the authorize and callback steps.

The backend exposes these endpoint groups:

- `/api/oauth/personas`, `/api/oauth/authorize`, `/api/oauth/token`, `/api/oauth/session`, and `/api/oauth/revoke` handle the mock OAuth flow, set an HttpOnly session cookie, and compute effective access per persona.
- `/api/me/preferences` stores theme, color scheme, and density for the signed-in user.
- `/api/me/workspace-widgets` stores widget metadata, placement, and size keyed by workspace ID and requires the `workspace-admin` role's `manageWidgets` capability on writes.
- `/api/me/workspace-metadata` stores workspace name, icon, description, and badge overrides keyed by workspace ID and requires the `workspace-admin` role's `editWorkspaceMetadata` capability on writes.
- `/api/me/app-channels` stores each app's channel selection and requires the `workspace-admin` role's `switchAppChannel` capability on writes.
- `/api/me/apps` stores favourite app IDs and created apps.

[oauth-api.ts](../src/app/core/backend/oauth-api.ts) wraps the OAuth endpoints and validates their responses.
[auth.service.ts](../src/app/core/state/auth.service.ts) validates the session before the shell route matches and then calls `DesignSystemPreferencesService.load()`, so the shell renders with the saved theme.
[design-system-preferences.ts](../src/app/core/state/design-system-preferences.ts) validates preference payloads, and [design-system-preferences.service.ts](../src/app/core/state/design-system-preferences.service.ts) applies them to `DsDesignSystemService` and queues `PUT /api/me/preferences` writes.
[user-apps.persistence.ts](../src/app/features/apps/state/user-apps.persistence.ts) validates and serializes user app snapshots, while [user-apps.store.ts](../src/app/features/apps/state/user-apps.store.ts) loads through `resource()` and saves through intent methods.
[workbench.persistence.ts](../src/app/features/workbench/state/workbench/workbench.persistence.ts) validates and serializes workspace widgets through Observables, while [workbench.store.ts](../src/app/features/workbench/state/workbench/workbench.store.ts) loads through `rxResource()`, overlays local edits on persisted widgets, and debounces and serializes saves with RxJS operators.
[widget-layout.ts](../src/app/features/workbench/state/workbench/widget-layout.ts) contains pure layout helpers for clamping, free-position search, and UUID generation.
[workspace-metadata.persistence.ts](../src/app/features/workbench/state/workspace-metadata/workspace-metadata.persistence.ts) validates and serializes workspace metadata, while [workspace-metadata.store.ts](../src/app/features/workbench/state/workspace-metadata/workspace-metadata.store.ts) loads through `resource()`, merges overrides over tab workspaces, and serializes saves.
[app-channel.persistence.ts](../src/app/features/workbench/state/app-channel/app-channel.persistence.ts) validates and serializes app channel selections, while [app-channel.store.ts](../src/app/features/workbench/state/app-channel/app-channel.store.ts) loads through `resource()`, merges edits, saves through intent methods, and syncs selections into `WidgetChannelService`.
Components never call persistence services or browser storage directly.
Logout revokes the session, clears shared widget states, resets app channel assignments and design system preferences, and returns to the authorize route.
Standalone remote previews do not share host preferences or backend sessions and start from their bootstrap `provideDesignSystem()` defaults.

## Debugging state

There is no Redux DevTools because showcase has no global store or action stream.
Use Angular DevTools with the service instances and intent methods instead:

- Install the Angular DevTools extension and run a development build.
- In the Components tab, select `AppShell`, `WorkspacePage`, or a widget component and open **Show Signal Graph** to inspect signals, computeds, linked signals, effects, and resources; use **Watch signal**, **Set breakpoint**, and upstream/downstream highlighting to trace why a value changed.
- In the Injector Tree tab, root providers include `AuthService`, `AccessService`, `SharedStateService`, `WidgetChannelService`, `WidgetCatalog`, `DsDesignSystemService`, and `DesignSystemPreferencesService`, while the route injector provides `WorkbenchStore`, `WorkspaceMetadataStore`, `WorkspaceSidebarStore`, `AppChannelStore`, and `UserAppsStore`; use the provider log button to get an instance in the console.
- In development mode, [AppShell](../src/app/shell/shell.ts) installs a console bridge through [debug-bridge.ts](../src/app/shell/utils/debug-bridge.ts) on `globalThis.__showcase`.
  The bridge exposes `auth`, `access`, `workbench`, `userApps`, `sharedState`, `channels`, `catalog`, `designSystem`, and `preferences` and is removed when the shell is destroyed.
  Example console calls: `__showcase.auth.status()`, `__showcase.workbench.workspaceWidgets()`, `__showcase.userApps.favouriteAppIds()`, `__showcase.sharedState.readWidgetState({ workspaceId, widgetId })`, `__showcase.channels.channelKeyForApp("seed:overview")`, `__showcase.catalog.failures()`, and `__showcase.designSystem.colorScheme()`.
- Treat intent methods as the action log: set breakpoints or logpoints on `WorkbenchStore.addWidget`, `updateWidget`, `removeWidget`, `updateLayout`, `WorkspaceMetadataStore.updateWorkspaceMetadata`, `WorkspaceSidebarStore.setCollapsed`, `setWidth`, `toggleCollapsed`, `AppChannelStore.setAppChannel`, `UserAppsStore.toggleFavourite`, `createApp`, `removeCreatedApp`, `SharedStateService.setWidgetState`, `seedWidgetStates`, `clearWidgetState`, `WidgetChannelService.publish`, `setAppChannel`, `replaceAppChannels`, `resetAppChannels`, `WidgetCatalog.reload`, `DesignSystemPreferencesService.setTheme`, `setColorScheme`, `setDensity`, and `OAuthApi.authorize`, `exchangeCode`, `revokeSession`.
- Backend state can be inspected in `tmp/local-backend/state.json` or through the `/api/me/*` and `/api/oauth/session` endpoints while signed in; delete the file and restart the backend to reset stored state.

Host stores, `SharedStateService`, `DsDesignSystemService`, the shell, dialogs, menus, and widget components assign `debugName` to their signals, computeds, linked signals, effects, and resources so the signal graph uses readable node names.
Keep `debugName` on new reactive state.

## Guidelines

- Keep transient widget state inside the widget component.
- Use `signal()` for writable local state and `computed()` for derived state.
- Use `linkedSignal()` for state derived from an input that must reset when the input changes.
- Do not use `effect()` to derive one state value from another; use `computed()`.
- Supply widget state from the host through `SharedStateService` using the generic `WidgetStateSnapshot<TState>` contract.
- Keep each widget's state interfaces, defaults, and type guards in its own `src/app/models/` and `src/app/constants/` folders; do not add widget-specific state types to `@shared-state/shared-state` or another widget.
- Send host intents through `onAction` or a typed shared service instead of mutating host-owned state from a remote.
- Use `injectWidgetChannel()` and the typed message catalog for cross-widget communication instead of importing peer widgets, emitting DOM events, or using an untyped bus.
- Do not import from `apps/showcase` in a widget remote.
- Do not store application state in `localStorage`; persist it through backend services and load it with `resource()`.
- Mutate persisted state only through intent methods so backend writes stay in sync.
- Give new signals, computeds, linked signals, effects, and resources a `debugName`.
- Keep the `__showcase` debug bridge guarded by `isDevMode()`.
- Do not create a global application store without a specific cross-domain requirement.
- Do not add NgRx Store or NgRx SignalStore while signals, services, and `@shared-state/shared-state` cover the need; evaluate a feature-scoped signal store only for normalized entities, devtools, or complex async orchestration, and document the exception in this doc and the state-management skill.

The repository agent skill for these conventions is [state-management](../../../.agents/skills/state-management/SKILL.md), with implementation patterns in [state-patterns.md](../../../.agents/skills/state-management/references/state-patterns.md).
