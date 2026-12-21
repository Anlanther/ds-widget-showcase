# Grid State Service

`@shared-state/shared-state` provides `GridStateService`, a shared singleton that stores generic persisted grid snapshots and lets showcase connect a backend persistence handler.
It is registered in `createSharedConfig()` alongside the other shared-state singletons, so the host and every widget remote use the same instance.
The AG Grid payload inside each snapshot is owned by `@widget-kit/grid`; this package only owns keys, envelopes, persistence wiring, and pruning.

## Contracts

`grid-state.model.ts` exports:

- `GridInstanceStateKey` - `{ appId, workspaceId, widgetId, gridId }` identifying one grid in one widget placement.
- `GridWidgetInstanceKey` - the same key without `gridId`, identifying a widget placement for pruning.
- `GridStateSnapshot` - `{ schemaVersion, state }` generic envelope; `state` is opaque to the host.
- `GridStatePersistenceHandler` - `{ persist(states: ReadonlyMap<string, GridStateSnapshot>) }` callback interface used by the host.
- `gridStateKey(parts)` - encodes each segment and joins with `:`, isolating every widget placement and grid.
- `gridWidgetStatePrefix(parts)` - encodes the app, workspace, and widget prefix used by `removeWidgetStates()`.

`GridStateService` in `grid-state.service.ts` exposes:

- `states` - readonly signal map of key to snapshot.
- `connected` - computed true when a host persistence handler is connected.
- `saveError` - signal with the latest host save error message.
- `connect(handler)` - registers the persistence handler and returns a disconnect callback that only clears its own handler.
- `hydrate(states)` - replaces the snapshot map without writing to persistence, used after host load.
- `stateFor(key)` and `selectGridState(key)` - read one snapshot reactively.
- `update(key, snapshot)` - sets one snapshot and calls the connected handler's `persist(next)`.
- `removeGridState(key)` - removes one snapshot and persists.
- `removeWidgetStates(instance)` - removes every snapshot whose key starts with the widget prefix and persists.
- `snapshotsForWidget(instance)` - returns all snapshots for a widget placement for diagnostics.
- `replace(states)` - replaces the map without persistence, used by tests and helpers.
- `reportSaveError(message)` - reports a host persistence result.
- `reset()` - clears the map and save error without persistence, used on logout.

## Host persistence flow

Showcase's `GridStateStore` connects a handler that pushes snapshot maps into a debounced RxJS save stream.
`GridStateStore.load()` loads `GET /api/me/grid-state` and calls `GridStateService.hydrate()`; `AuthService` awaits it during session initialization and after OAuth callback completion, before shell widgets mount.
`GridStateStore` saves changed maps through `PUT /api/me/grid-state`, serializes writes, reports errors through `saveError` and `GridStateService.reportSaveError()`, and resets on logout.
`WorkspacePage.onRemoveWidget()` calls `GridStateStore.removeWidget({ appId, workspaceId, widgetId })`, which calls `GridStateService.removeWidgetStates()` so removing a widget prunes every grid snapshot for that placement.

Standalone remote previews do not connect a persistence handler, so `update()` still updates the in-memory map for the session while saves remain session-only.
Widgets create `gridStateKey()` keys from their `host` input fields (`appId`, `workspaceId`, `widgetId`) plus a stable local `gridId`.

## Usage

```ts
import { GridStateService, gridStateKey } from "@shared-state/shared-state";

const host = this.host();
const key = gridStateKey({
    appId: host.appId,
    workspaceId: host.workspaceId,
    widgetId: host.widgetId,
    gridId: "orders-editable",
});

const saved = this.gridStateService.stateFor(key);
```

Pass a serializable snapshot envelope to `update()` when persisting state from a widget controller, and use `removeWidgetStates()` only through host removal flow rather than from inside a still-mounted widget.

See [grid-state.md](../../../libs/widget-kit/grid/docs/grid-state.md) for the AG Grid payload, `initialState` sanitization, and `GridStateController`, and [state-management.md](../../../apps/showcase/docs/state-management.md) for showcase wiring and debugging.
