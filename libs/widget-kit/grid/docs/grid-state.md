# Grid State

Grid view state and edited column definitions persist per widget placement through the generic `WidgetStateService` in `@shared-state/shared-state`, showcase's `WidgetStateStore`, and `GridStateController` in `@widget-kit/grid`.
The host loads saved snapshots before workspace widgets mount, and each widget passes sanitized saved view state to AG Grid through `initialState`.

## Identity and storage

Use `gridStateKey({ appId, workspaceId, widgetId, gridId })` from `@widget-kit/grid` to key each grid.
`widgetId` is the host-provided widget instance UUID, so multiple placements of the same widget type in the same or different workspaces stay isolated.
`gridStateKey()` delegates to generic `widgetStateKey({ appId, workspaceId, widgetId, key: gridId })`, so the encoded key keeps the existing four-segment shape and legacy grid snapshots continue to resolve.
`gridWidgetStatePrefix({ appId, workspaceId, widgetId })` identifies every grid belonging to one placement for pruning.

`WidgetStateService` is a shared singleton from `@shared-state/shared-state`.
It owns an in-memory `ReadonlyMap<string, WidgetStateSnapshot>` and is registered in `createSharedConfig()` so showcase and every widget remote resolve the same instance.
The snapshot envelope is generic and contains no AG Grid types:

```ts
export interface WidgetStateSnapshot {
    readonly schemaVersion: number;
    readonly state: unknown;
}
```

`WidgetStateStore` in showcase connects a persistence handler to `WidgetStateService`, loads `/api/me/widget-state` after session validation, hydrates the shared service before widgets mount, and saves serialized snapshots to the local backend through a debounced queue.
Standalone remote previews use `WidgetStateService` without a persistence handler, so grid state remains session-only there.
See [widget-state-persistence.md](../../../shared-state/docs/widget-state-persistence.md) for the generic contract.

## Persisted payload

`@widget-kit/grid` owns the payload inside `WidgetStateSnapshot.state`:

```ts
interface PersistedGridStatePayload {
    readonly view?: GridState;
    readonly columnDefinitions?: readonly GridColumnSpec<never>[];
}
```

`GRID_STATE_SCHEMA_VERSION` is currently `1`.

`PERSISTED_GRID_STATE_KEYS` limits saved view state to:

- `columnOrder`, `columnPinning`, `columnSizing`, `columnVisibility`, `columnHeaderName`
- `sort`, `filter`
- `rowGroup`, `aggregation`, `pivot`, `showValuesAs`

Pagination, scroll position, focused cell, row selection, and find state are intentionally not persisted, matching the user decision that pagination is not part of saved grid state.
`selectPersistedGridState()` picks only tracked keys.
`sanitizePersistedGridState()` filters column ids in column-order, pinning, visibility, sizing, sort, filter, row-group, aggregation, pivot, show-values-as, and header-name state so stale columns from removed specs are dropped.
`buildGridStateSnapshot()` wraps the payload in the envelope, and `parseGridStateSnapshot()` reads it back.

`serializeGridColumnSpecs()` strips non-serializable callback fields from column definitions before persistence.
`restoreGridColumnSpecs(baseSpecs, snapshot)` validates and merges saved definitions over the current base specs so callbacks such as tooltips and formatters survive reload.
`initialGridStateFromSnapshot(snapshot, columnIds?)` returns the sanitized view state for `[initialState]`.

## GridStateController

Create a `GridStateController` when the grid is ready:

```ts
protected initialState = computed(() =>
    initialGridStateFromSnapshot(
        this.widgetStateService.stateFor(this.gridKey()),
        CORE_GRID_COLUMN_IDS,
    ),
);

protected onGridReady(event: GridReadyEvent<Order>): void {
    this.gridApi = event.api;
    this.stateController = new GridStateController<Order>({
        api: event.api,
        key: this.gridKey(),
        widgetStateService: this.widgetStateService,
        getColumnDefinitions: () => this.currentColumnSpecs,
    });
}

protected onStateUpdated(event: StateUpdatedEvent<Order>): void {
    this.stateController?.onStateUpdated(event);
}
```

The controller:

- Requires `EventApiModule` on the grid, because it subscribes to `columnResized` to tell user column resizing apart from automatic flex layout changes.
- Ignores events whose sources are only `gridInitializing` or `api`.
- Persists only when at least one tracked state source is present.
- Ignores `columnSizing`-only updates unless a user column resize or user auto-size source occurred, so a grid that is merely laid out with flex columns does not create saved state before the user changes anything.
- Debounces saves (350ms by default) and deduplicates identical payloads.
- Updates the shared service snapshot, which the host persistence store queues to the backend.
- Flushes pending state synchronously on `dispose()` and `flush(state?)`, so widget mode switches and component destruction do not lose pending writes.
- Provides `onGridPreDestroyed(event)` for grids that can wire it through grid options.
- Provides `applySavedState(state)` for late hydration; call it before user interaction if hydration can arrive after grid creation.

Call `stateController.flush(api.getState())` after imperative column definition or view changes when immediate persistence is required.
Call `stateController.dispose()` before destroying the grid, such as when a widget switches between grid modes, and in `DestroyRef` cleanup.

## Initial state behaviour

The showcase host loads widget state in `AuthService` after session validation and preferences, before the shell route renders workspace widgets.
Widgets read saved snapshots through `widgetStateService.stateFor(key)` in a computed signal and pass the sanitized value to `[initialState]`.
AG Grid reads `initialState` once during grid initialization, so the computed value must be available at the first template render.
If a widget supports persisted column definition edits, restore column specs before resolving `columnDefs` for the initial render:

```ts
const savedSpecs = restoreGridColumnSpecs(BASE_SPECS, savedSnapshot);
```

Read the saved snapshot untracked when computing initial definitions so later saves during the session do not recompute and reset the live grid.

## Saving server grid state

Server-paged grids use the same controller and initialState binding.
Restored filter and sort models are applied at initialization and passed to the Infinite Row Model datasource, which requests matching backend data.
Filter and sort changes continue to persist through `stateUpdated`.

## Pruning and reset

Showcase calls `WidgetStateStore.removeWidget({ appId, workspaceId, widgetId })` when a workspace widget is removed.
`WidgetStateService.removeWidgetStates()` deletes every snapshot whose key starts with the widget prefix and queues a persistence write, so removing one placement clears only that placement's grid state.
`WidgetStateStore.reset()` and `WidgetStateService.reset()` clear widget state on logout without writing, and the next session loads fresh snapshots.

Use `WidgetStateService.snapshotsForWidget({ appId, workspaceId, widgetId })` for diagnostics.
The showcase debug bridge exposes `widgetState` in development mode for inspecting the shared store and host store signals.

## Backend contract

Showcase's `WidgetStatePersistence` reads and writes `GET` and `PUT /api/me/widget-state`.
The local backend stores the map on each user's `widgetState` field, validates snapshot envelopes, and bounds key length, snapshot shape, entry count, and total payload size.
Legacy `gridState` entries are migrated into `widgetState` during user-state normalization.
See [local-backend.md](../../../../tools/local-backend/docs/local-backend.md) for endpoint and limit details and [state-management.md](../../../../apps/showcase/docs/state-management.md) for showcase ownership.
