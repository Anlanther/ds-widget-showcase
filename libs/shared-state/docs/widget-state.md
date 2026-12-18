# Widget State

`@shared-state/shared-state` provides `SharedStateService`, a shared singleton that lets the showcase host supply state to widget remotes.
It is registered as a shared singleton through `createSharedConfig()` in [tools/module-federation/shared.ts](../../../tools/module-federation/shared.ts), so the host and every widget remote use one instance.

## Contract

- `WidgetStateByKind` in [widget-state.ts](../src/lib/widget-state.ts) maps each `WidgetKind` to its widget state shape.
- `WidgetKind` and the generic `WidgetStateFor<K>` type are derived from that map.
- `WidgetStateSnapshot<TState>` adds a widget state value to `WidgetInstanceInputs` for host seeding.
- `DEFAULT_WIDGET_STATES` exports the default state for each kind, which widgets use when the host has not supplied state.
- Per-widget state interfaces and defaults live in [widget-states](../src/lib/widget-states/).

This keeps the host mock data and the remote widget state readers aligned through the same shared types.
The generic `TState` parameter keeps `setWidgetState`, `readWidgetState`, and `selectWidgetState` usable for any widget state shape.

## Host flow

[Workbench](../../../apps/showcase/src/app/features/workbench/workbench.ts) injects `SharedStateService` and seeds state in its constructor with `createMockWidgetStates(WORKSPACE_TABS)` from `@testing-utils/testing-utils`.
The mock data files live one per widget remote under [mock-data](../../testing-utils/src/lib/mock-data/) in the `testing-utils` library.
`createMockWidgetStates()` walks the workspace tab sources and resolves state for each configured widget instance using its `kind` and `preset`; see [testing-utils.md](../../testing-utils/docs/testing-utils.md).
State is keyed by `workspaceId` and `widgetId`, so the same widget kind can have different state in different workspaces.

## Widget flow

Each widget injects `SharedStateService` and calls `selectWidgetState<TState>(this.widgetId, this.workspaceId)`.
That returns a reactive `Signal` for the instance state.
Widgets fall back to the matching default from `@shared-state/shared-state` when host state is absent, which keeps standalone remote previews usable.
Widgets own transient interactions such as filters and draft overrides with `linkedSignal()` sourced from the host state signal.
Local state resets when host state changes or when the widget unmounts.
Widgets still send host intents through `onAction` with `WidgetAction`.

## Adding widget state

1. Add the state interface and default to `libs/shared-state/src/lib/widget-states/`.
2. Add the kind entry to `WidgetStateByKind` and `DEFAULT_WIDGET_STATES` in `widget-state.ts`, and export the new state file from `src/index.ts`.
3. Add a mock data file for the widget remote under `libs/testing-utils/src/lib/mock-data/` and export it from `libs/testing-utils/src/index.ts`.
4. Register the mock data map in `WIDGET_MOCK_STATES` in `libs/testing-utils/src/lib/mock-data/widget-state.mock.ts`.
5. Read that state in the widget with `selectWidgetState<TState>`.

Design system user preferences continue to flow through `DesignSystemPreferencesService` and the shared `DsDesignSystemService`; see [state-management.md](../../../apps/showcase/docs/state-management.md).
