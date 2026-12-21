# Widget State

`@shared-state/shared-state` provides `SharedStateService`, a shared singleton that lets the showcase host supply state to widget remotes.
It is registered as a shared singleton through `createSharedConfig()` in [tools/module-federation/shared.ts](../../../tools/module-federation/shared.ts), so the host and every widget remote use one instance.

## Contract

- `SharedStateService` in [shared-state.service.ts](../src/lib/shared-state.service.ts) stores host-supplied widget state keyed by `workspaceId` and `widgetId`.
- `WidgetStateSnapshot<TState>` in [widget-state.ts](../src/lib/widget-state.ts) adds a widget state value to `WidgetInstanceInputs` for host seeding.
- Each widget owns its state interfaces, default state, and type guards in its own `src/app/models/` and `src/app/constants/` folders.
- This library stays widget-agnostic: it has no widget kind list, widget state interfaces, or per-widget defaults, so widget projects remain decoupled.

The generic `TState` parameter keeps `setWidgetState`, `readWidgetState`, and `selectWidgetState` usable for any widget state shape.
The host passes state as an opaque payload and each widget interprets it with its own state type.

## Host flow

[AppShell](../../../apps/showcase/src/app/shell/shell.ts) injects `SharedStateService` and seeds state in its constructor with `createMockWidgetStates(WORKSPACE_TABS)` from `@testing-utils/testing-utils`.
Mock data files live one per widget remote under [mock-data](../../testing-utils/src/lib/mock-data/) in the `testing-utils` library as opaque host fixtures, when a widget needs seeded mock state.
`createMockWidgetStates()` walks the workspace tab sources and resolves state for each configured widget instance using its widget `type` and `preset`; see [testing-utils.md](../../testing-utils/docs/testing-utils.md).
When no fixture matches, the host seeds nothing and the widget falls back to its own default state.
State is keyed by `workspaceId` and `widgetId`, so the same widget type can have different state in different workspaces.
Showcase passes each workspace widget instance's `metadata.uuid` as `widgetId`, so instance metadata and state stay aligned.

## Widget flow

Each widget injects `SharedStateService` and calls `selectWidgetState<TState>(identity.widgetId, identity.workspaceId)` with the signals from `widgetHostIdentity(this.host)`, using the state type from its own `src/app/models/`.
That returns a reactive `Signal` for the instance state.
Widgets fall back to their own default state from `src/app/constants/` when host state is absent, which keeps standalone remote previews usable.
Widgets own transient interactions such as filters and draft overrides with `linkedSignal()` sourced from the host state signal.
Local state resets when host state changes or when the widget unmounts.
Widgets still send host intents through `host().onAction` with `WidgetAction`.

## Adding widget state

1. Add the state interface, related domain types, and type guards to the widget's `src/app/models/`.
2. Add the widget's default state to its `src/app/constants/`.
3. Read that state in the widget with `selectWidgetState<TState>` and fall back to the widget default.
4. Add an opaque mock data file for the widget remote under `libs/testing-utils/src/lib/mock-data/`, export it from `libs/testing-utils/src/index.ts`, and register it in `WIDGET_MOCK_STATES` in `libs/testing-utils/src/lib/mock-data/widget-state.mock.ts`.
5. Define the widget's `WidgetMetadata` in its own `<widget-name>.metadata.ts`, expose it through `./Metadata`, and let the host `WidgetCatalog` discover it.

Do not add widget state interfaces, defaults, or widget kind maps to `libs/shared-state`; generic shared contracts and state services belong there, not widget-specific values.

Design system user preferences continue to flow through `DesignSystemPreferencesService` and the shared `DsDesignSystemService`; see [state-management.md](../../../apps/showcase/docs/state-management.md).
Persisted widget grid view and column definition state uses the separate generic `GridStateService` in [grid-state.md](./grid-state.md).
