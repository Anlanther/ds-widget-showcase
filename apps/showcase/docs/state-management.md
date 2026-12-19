# State Management

Showcase keeps state with the owner that needs it and uses signals for reactive local state.
There is no global application store, NgRx Store, or NgRx SignalStore.
State that crosses the host and remote boundary uses typed contracts or shared singleton services.

## Ownership

| Owner                 | State                                                            | Location                                                                                                                                                                               |
| --------------------- | ---------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Host shell            | Open and active tabs, shell notice, top-bar controls             | [shell.ts](../src/app/shell/shell.ts)                                                                                                                                                  |
| Workspace page        | Selected workspace, workspace notice, and editor state           | [workspace-page.ts](../src/app/features/workbench/workspace-page.ts)                                                                                                                   |
| App directory         | Search query, category, and tag filters over the catalog         | [apps-directory.ts](../src/app/features/apps/apps-directory.ts)                                                                                                                        |
| User app preferences  | Favourite app IDs and created apps                               | [user-apps.store.ts](../src/app/features/apps/state/user-apps.store.ts), [user-apps.storage.ts](../src/app/features/apps/state/user-apps.storage.ts)                                   |
| Workspace widgets     | Widget instance metadata, placement, and size keyed by workspace | [workbench.store.ts](../src/app/features/workbench/state/workbench.store.ts)                                                                                                           |
| Host workspace seed   | Tabs, workspaces, and seed widget references                     | [workbench.model.ts](../src/app/features/workbench/models/workbench.model.ts), [workspace-tabs.constants.ts](../src/app/features/workbench/constants/workspace-tabs.constants.ts)      |
| Remote widget catalog | Discovered widget metadata from manifest remotes                 | [widget-catalog.ts](../src/app/core/federation/widget-catalog.ts), [widget-metadata.ts](../../../libs/shared-state/src/lib/widget-metadata.ts)                                         |
| Host preferences      | Persisted token library, color scheme, and density               | [design-system-preferences.service.ts](../src/app/core/state/design-system-preferences.service.ts), [design-system-preferences.ts](../src/app/core/state/design-system-preferences.ts) |
| Shared runtime        | Active token library, color scheme, density, tokens, and icons   | [design-system.service.ts](../../../libs/design-system/ui/src/lib/core/design-system.service.ts)                                                                                       |
| Widget instance       | Form drafts, filters, overrides, and temporary status            | Each widget component under `apps/widgets/<widget-name>`                                                                                                                               |
| Cross-remote contract | Host inputs, widget identity, widget metadata, and actions       | [widget-contract.ts](../../../libs/shared-state/src/lib/widget-contract.ts), [widget-metadata.ts](../../../libs/shared-state/src/lib/widget-metadata.ts)                               |
| Cross-remote state    | Host-supplied widget state keyed by widget instance              | [shared-state.service.ts](../../../libs/shared-state/src/lib/shared-state.service.ts), [widget-state.ts](../../../libs/shared-state/src/lib/widget-state.ts)                           |

`DsDesignSystemService` is a shared singleton through [tools/module-federation/shared.ts](../../../tools/module-federation/shared.ts), so theme, color scheme, density, and token changes made in the host update every remote widget without extra providers.
The same file shares `@shared-state/shared-state`, so `SharedStateService` keeps one instance across the host and remotes.

Promote state from a component to a feature service only when sibling components need it and it should outlive the component.
Provide feature state on the route rather than in root when its lifetime should match a route.
Add a shared singleton to `libs/shared-state` and `createSharedConfig()` when remote widgets must read or write it.

## File placement

- App-wide state services live in `src/app/core/state/`.
- Feature state shared by components lives in `src/app/features/<feature>/state/<name>.store.ts`.
- Component-local view state stays in the component and does not get a folder.
- Non-state infrastructure, such as remote widget loading, lives in `services/`.
- Use `state/` as the folder name, not `store/`, because the project does not use NgRx stores.
- Do not create empty `state/` or `store/` folders before shared state exists.

Shell state lives in `shell.ts`, workspace page state lives in `workspace-page.ts`, and workspace widget instances live in the route-provided `WorkbenchStore`.
The route-provided `UserAppsStore` keeps favourites and created apps for the workbench session and restores them from storage on reload.
Extract shell state to `features/workbench/state/workbench.store.ts` when another component or route needs to read or update it.
See [workspace-widgets.md](./workspace-widgets.md) for the widget grid and metadata state flow.

## Widget contract

[remote-widget.ts](../src/app/features/workbench/components/remote-widget/remote-widget.ts) passes the shared contract inputs to each remote widget.
Every widget receives `widgetId`, `workspaceId`, the card chrome inputs, and an `onAction` callback input.
The full contract is documented in [widget-contract.md](../../../libs/shared-state/docs/widget-contract.md).

Widget data and initial state are supplied through `SharedStateService` instead of a `preset` input.
[shell.ts](../src/app/shell/shell.ts) seeds that service in its constructor with `createMockWidgetStates(WORKSPACE_TABS)` from `@testing-utils/testing-utils` using each seed widget's `uuid` as `widgetId`.
Mock data lives one file per widget remote in the `testing-utils` library under [mock-data](../../../libs/testing-utils/src/lib/mock-data/), and `createMockWidgetStates()` resolves each configured widget instance by kind and preset as opaque payloads.
The generic `WidgetStateSnapshot<TState>` contract and shared state service live in [widget-state.ts](../../../libs/shared-state/src/lib/widget-state.ts); see [widget-state.md](../../../libs/shared-state/docs/widget-state.md).
Each widget owns its state interface, default state, and type guards under `apps/widgets/<widget-name>/src/app/models/` and `src/app/constants/`, keeping widget projects decoupled.

Widgets read their instance state with `selectWidgetState<TState>(widgetId, workspaceId)` and fall back to their own default state when the host has not seeded any.
The host passes instance `metadata.name` and `metadata.description` as the chrome `title` and `subtitle`, and passes `metadata.uuid` as `widgetId`.
Widget type metadata, including default names, descriptions, tags, categories, icons, and default sizes, is loaded at runtime from each remote's `./Metadata` expose by [widget-catalog.ts](../src/app/core/federation/widget-catalog.ts).
Widgets own their local view state and send host intents through `onAction` using `WidgetAction`.
[workspace-page.ts](../src/app/features/workbench/workspace-page.ts) handles actions in `onWidgetAction()`, which currently maps the `notify` action to the workspace notice.
Stats report opening, activity mark-as-read, team invitation, and showcase sampler actions emit notifications this way.
Local editing such as resetting forms or adjusting goals stays inside the widget.

Widgets also declare `widgetId` and `workspaceId` so state is keyed by instance.
The standalone remote preview passes `widgetId="preview"` and `workspaceId="preview"` in each `src/remote/remote-shell.ts` and uses the widget's own default state fallback.

## Remote loading state

[remote-widget-loader.ts](../src/app/features/workbench/services/remote-widget-loader.ts) resolves the widget type to its discovered container, caches the `loadRemote` component promise per type, and removes failed entries so a retry can succeed.
[remote-widget.ts](../src/app/features/workbench/components/remote-widget/remote-widget.ts) models loading, resolved, and error states with `resource()`.
The template shows a loading status, renders the resolved component through `NgComponentOutlet`, and shows an alert with a retry action when loading fails.
[widget-catalog.ts](../src/app/core/federation/widget-catalog.ts) models metadata discovery with `resource()`, keeps per-remote failures, and exposes `reload()` for the floating widget menu retry action.

## State lifetime

Switching tabs or workspaces destroys the current widget components, so their local signals reset to the host-supplied state.
That is the intended behavior for transient view state.
Workspace widget metadata, placement, and size live in the route-provided `WorkbenchStore`, so grid edits survive tab and workspace switches for the session and reset on reload.
Use `linkedSignal()` when local state must reset in response to host state changes.
Settings overrides, goal adjustments, team filters and follow state, activity read state, controls values, surface lab selections, and stats status all use `linkedSignal()` with the widget host state signal as the source.

`SharedStateService` keys host state by `widgetId` and `workspaceId` in the shared singleton rather than keeping a hidden long-lived copy in the remote.
When data comes from the server, load it through a shared repository or `resource()` layer and pass it into `SharedStateService` instead of duplicating objects in inputs.

## Preference persistence

[design-system-preferences.ts](../src/app/core/state/design-system-preferences.ts) reads and writes the `prism-theme`, `prism-color-scheme`, and `prism-density` keys in `localStorage`.
It validates stored values and ignores storage errors in restricted browser contexts.

[app.config.ts](../src/app/app.config.ts) calls `readStoredDesignSystemPreferences()` before bootstrap and passes the stored values to `provideDesignSystem()`, with `md` as the density fallback.
Runtime changes flow through [design-system-preferences.service.ts](../src/app/core/state/design-system-preferences.service.ts), which updates `DsDesignSystemService` and writes the matching storage key.
Components do not call storage helpers directly.
Standalone remote previews do not share host preferences and start from their bootstrap `provideDesignSystem()` defaults.

[user-apps.storage.ts](../src/app/features/apps/state/user-apps.storage.ts) reads and writes the `showcase-favourite-apps` and `showcase-created-apps` keys in `localStorage`.
It validates every stored favourite ID and created app record, drops invalid entries, and ignores storage errors in restricted browser contexts.
[user-apps.store.ts](../src/app/features/apps/state/user-apps.store.ts) loads those values when the route-scoped store is created and persists each change through intent methods; components never call storage helpers directly.

## Guidelines

- Keep transient widget state inside the widget component.
- Use `signal()` for writable local state and `computed()` for derived state.
- Use `linkedSignal()` for state derived from an input that must reset when the input changes.
- Do not use `effect()` to derive one state value from another; use `computed()`.
- Supply widget state from the host through `SharedStateService` using the generic `WidgetStateSnapshot<TState>` contract.
- Keep each widget's state interfaces, defaults, and type guards in its own `src/app/models/` and `src/app/constants/` folders; do not add widget-specific state types to `@shared-state/shared-state` or another widget.
- Send host intents through `onAction` or a typed shared service instead of mutating host-owned state from a remote.
- Do not import from `apps/showcase` in a widget remote.
- Do not create a global application store without a specific cross-domain requirement.
- Do not add NgRx Store or NgRx SignalStore while signals, services, and `@shared-state/shared-state` cover the need; evaluate a feature-scoped signal store only for normalized entities, devtools, or complex async orchestration, and document the exception in this doc and the state-management skill.

The repository agent skill for these conventions is [state-management](../../../.agents/skills/state-management/SKILL.md), with implementation patterns in [state-patterns.md](../../../.agents/skills/state-management/references/state-patterns.md).
