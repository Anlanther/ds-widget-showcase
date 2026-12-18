# State Management

Showcase keeps state with the owner that needs it and uses signals for reactive local state.
There is no global application store, NgRx Store, or NgRx SignalStore.
State that crosses the host and remote boundary uses typed contracts or shared singleton services.

## Ownership

| Owner                 | State                                                          | Location                                                                                                                                                                                                                                                                              |
| --------------------- | -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Host shell            | Active tab, selected workspace, workspace notice               | [workbench.ts](../src/app/features/workbench/workbench.ts)                                                                                                                                                                                                                            |
| Host catalog          | Tabs, workspaces, widget configuration, remote mappings        | [workbench.model.ts](../src/app/features/workbench/models/workbench.model.ts), [workspace-tabs.constants.ts](../src/app/features/workbench/constants/workspace-tabs.constants.ts), [widget-remotes.constants.ts](../src/app/features/workbench/constants/widget-remotes.constants.ts) |
| Host preferences      | Persisted token library, color scheme, and density             | [design-system-preferences.service.ts](../src/app/core/state/design-system-preferences.service.ts), [design-system-preferences.ts](../src/app/core/state/design-system-preferences.ts)                                                                                                |
| Shared runtime        | Active token library, color scheme, density, tokens, and icons | [design-system.service.ts](../../../libs/design-system/ui/src/lib/core/design-system.service.ts)                                                                                                                                                                                      |
| Widget instance       | Form drafts, filters, overrides, and temporary status          | Each widget component under `apps/widgets/<widget-name>`                                                                                                                                                                                                                              |
| Cross-remote contract | Host inputs, widget identity, and widget actions               | [widget-contract.ts](../../../libs/showcase/state/src/lib/widget-contract.ts)                                                                                                                                                                                                         |

`DsDesignSystemService` is a shared singleton through [tools/module-federation/shared.ts](../../../tools/module-federation/shared.ts), so theme, color scheme, density, and token changes made in the host update every remote widget without extra providers.
The same file shares `@showcase/state` so any future runtime state service added there keeps one instance across the host and remotes.

Promote state from a component to a feature service only when sibling components need it and it should outlive the component.
Provide feature state on the route rather than in root when its lifetime should match a route.
Add a shared singleton to `libs/showcase/state` and `createSharedConfig()` when remote widgets must read or write it.

## File placement

- App-wide state services live in `src/app/core/state/`.
- Feature state shared by components lives in `src/app/features/<feature>/state/<name>.store.ts`.
- Component-local view state stays in the component and does not get a folder.
- Non-state infrastructure, such as remote widget loading, lives in `services/`.
- Use `state/` as the folder name, not `store/`, because the project does not use NgRx stores.
- Do not create empty `state/` or `store/` folders before shared state exists.

Workbench shell state currently lives in `workbench.ts`; extract it to `features/workbench/state/workbench.store.ts` when another component or route needs to read or update it.

## Widget contract

[remote-widget.ts](../src/app/features/workbench/components/remote-widget/remote-widget.ts) passes the shared contract inputs to each remote widget.
Every widget receives `widgetId`, `workspaceId`, the card chrome inputs, optional `preset`, and an `onAction` callback input.
The full contract is documented in [widget-contract.md](../../../libs/showcase/state/docs/widget-contract.md).

Widgets own their local view state and send host intents through `onAction` using `WidgetAction`.
[workbench.ts](../src/app/features/workbench/workbench.ts) handles actions in `onWidgetAction()`, which currently maps the `notify` action to the workspace notice.
Stats report opening, activity mark-as-read, team invitation, and showcase sampler actions emit notifications this way.
Local editing such as resetting forms or adjusting goals stays inside the widget.

Widgets also declare `widgetId` and `workspaceId` so any state that must survive unmount can be keyed by instance.
The standalone remote preview passes `widgetId="preview"` and `workspaceId="preview"` in each `src/remote/remote-shell.ts`.

## Remote loading state

[remote-widget-loader.ts](../src/app/features/workbench/services/remote-widget-loader.ts) caches the `loadRemote` component promise per widget kind and removes failed entries so a retry can succeed.
[remote-widget.ts](../src/app/features/workbench/components/remote-widget/remote-widget.ts) models loading, resolved, and error states with `resource()`.
The template shows a loading status, renders the resolved component through `NgComponentOutlet`, and shows an alert with a retry action when loading fails.

## State lifetime

Switching tabs or workspaces destroys the current widget components, so their local signals reset.
That is the intended behavior for transient view state.
Use `linkedSignal()` when local state must reset in response to an input change such as `preset`.
Settings overrides, goal adjustments, team filters and follow state, activity read state, and stats status all use `linkedSignal()` with `preset` as the source.

When a real widget needs state that survives unmount, key it by `widgetId` and `workspaceId` in a workspace or shared service rather than keeping a hidden long-lived copy in the remote.
When data comes from the server, load it through a shared repository or `resource()` layer and pass IDs and read-only context to widgets instead of duplicating objects in inputs.

## Preference persistence

[design-system-preferences.ts](../src/app/core/state/design-system-preferences.ts) reads and writes the `prism-theme`, `prism-color-scheme`, and `prism-density` keys in `localStorage`.
It validates stored values and ignores storage errors in restricted browser contexts.

[app.config.ts](../src/app/app.config.ts) calls `readStoredDesignSystemPreferences()` before bootstrap and passes the stored values to `provideDesignSystem()`, with `md` as the density fallback.
Runtime changes flow through [design-system-preferences.service.ts](../src/app/core/state/design-system-preferences.service.ts), which updates `DsDesignSystemService` and writes the matching storage key.
Components do not call storage helpers directly.
Standalone remote previews do not share host preferences and start from their bootstrap `provideDesignSystem()` defaults.

## Guidelines

- Keep transient widget state inside the widget component.
- Use `signal()` for writable local state and `computed()` for derived state.
- Use `linkedSignal()` for state derived from an input that must reset when the input changes.
- Do not use `effect()` to derive one state value from another; use `computed()`.
- Send host intents through `onAction` or a typed shared service instead of mutating host-owned state from a remote.
- Do not import from `apps/showcase` in a widget remote.
- Do not create a global application store without a specific cross-domain requirement.
- Do not add NgRx Store or NgRx SignalStore while signals, services, and `@showcase/state` cover the need; evaluate a feature-scoped signal store only for normalized entities, devtools, or complex async orchestration, and document the exception in this doc and the state-management skill.

The repository agent skill for these conventions is [state-management](../../../.agents/skills/state-management/SKILL.md), with implementation patterns in [state-patterns.md](../../../.agents/skills/state-management/references/state-patterns.md).
