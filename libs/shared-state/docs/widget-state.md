# Widget State

`@shared-state/shared-state` provides `SharedStateService`, a shared singleton that lets the showcase host supply state to widget remotes.
It is registered as a shared singleton through `createSharedConfig()` in [tools/module-federation/shared.ts](../../../tools/module-federation/shared.ts), so the host and every widget remote use one instance.

## Contract

- `SharedStateService` in [shared-state.service.ts](../src/lib/shared-state.service.ts) stores host-supplied widget state keyed by `workspaceId` and `widgetId`.
- `WidgetStateSeed<TState>` in [widget-state.ts](../src/lib/widget-state.ts) adds a non-persisted widget state value to `WidgetInstanceInputs` for host seeding.
- Each widget owns its state interfaces, default state, and type guards in its own `src/app/models/` and `src/app/constants/` folders.
- This library stays widget-agnostic: it has no widget kind list, widget state interfaces, or per-widget defaults, so widget projects remain decoupled.

The generic `TState` parameter keeps `setWidgetState`, `readWidgetState`, and `selectWidgetState` usable for any widget state shape.
The host passes state as an opaque payload and each widget interprets it with its own state type.

## Host flow

The shell does not seed widget state at startup; app tabs derive from catalog cards and widgets start from their own defaults unless persisted state exists.
Hosts can supply non-persisted seeds through `SharedStateService.seedWidgetStates()` and the `createMockWidgetStates()` fixture helper from `@testing-utils/testing-utils` when fixture data provides configured widget instances.
Mock data files live one per widget remote under [mock-data](../../testing-utils/src/lib/mock-data/) in the `testing-utils` library as opaque host fixtures, when a widget needs seeded mock state.
`createMockWidgetStates()` walks workspace tab sources and resolves state for each configured widget instance using its widget `type` and `preset`; see [testing-utils.md](../../testing-utils/docs/testing-utils.md).
When no fixture matches, the host seeds nothing and the widget falls back to its own default state.
Host seeds are fallback initial state only; persisted widget state takes precedence over a host seed, and saved state such as an explicitly cleared filter set or message list remains authoritative.
State is keyed by `workspaceId` and `widgetId`, so the same widget type can have different state in different workspaces.
Showcase passes each workspace widget instance's `metadata.uuid` as `widgetId`, so instance metadata and state stay aligned.

## Widget flow

Each widget injects `SharedStateService` and calls `selectWidgetState<TState>(identity.widgetId, identity.workspaceId)` with the signals from `widgetHostIdentity(this.host)`, using the state type from its own `src/app/models/`.
That returns a reactive `Signal` for the instance seed state.
Widgets fall back to their own default state from `src/app/constants/` when host state is absent, which keeps standalone remote previews usable.
Widgets that persist widget-owned state use `PersistedWidgetState<TState>` and pass the host seed as part of their fallback; see [widget-state-persistence.md](./widget-state-persistence.md).
Transient interactions such as draft overrides remain local signals or `linkedSignal()` sourced from the relevant state.
Widgets still send host intents through `host().onAction` with `WidgetAction`.

## Adding widget state

1. Add the state interface, related domain types, parser, and type guards to the widget's `src/app/models/`.
2. Add the widget's default state, schema version, and local persisted state key to its `src/app/constants/`.
3. Persist widget-owned state with `PersistedWidgetState<TState>` in a component-provided store under `src/app/state/`, and pass the host `selectWidgetState<TState>` seed as part of the fallback when a fixture should apply only without saved state.
4. Add an opaque non-persisted mock seed file for the widget remote under `libs/testing-utils/src/lib/mock-data/`, export it from `libs/testing-utils/src/index.ts`, and register it in `WIDGET_MOCK_STATES` only when a fallback fixture is needed.
5. Define the widget's `WidgetMetadata` in its own `<widget-name>.metadata.ts`, expose it through `./Metadata`, and let the host `WidgetCatalog` discover it.

Do not add widget state interfaces, defaults, or widget kind maps to `libs/shared-state`; generic shared contracts and state services belong there, not widget-specific values.

Design system user preferences continue to flow through `DesignSystemPreferencesService` and the shared `DsDesignSystemService`; see [state-management.md](../../../apps/showcase/docs/state-management.md).
Persisted widget state uses `WidgetStateService` and `PersistedWidgetState<TState>`; see [widget-state-persistence.md](./widget-state-persistence.md).
