# Persisted Widget State

`@shared-state/shared-state` provides the generic persisted widget state layer shared by showcase and every widget remote.
Widgets own their state shape, defaults, schema versions, parsers, and local keys; the host owns loading, saving, pruning, and logout reset.

## Contract

`widget-state.model.ts` exports:

- `WidgetInstanceStateKey` - `{ appId, workspaceId, widgetId }` identifying one widget placement.
- `WidgetStateKeyParts` - the instance key plus a widget-local `key` string such as `state` or `filters`.
- `WidgetStateSnapshot` - `{ schemaVersion: number, state: unknown }`; the host persists the envelope without knowing widget types.
- `WidgetStatePersistenceHandler` - `{ persist(states: ReadonlyMap<string, WidgetStateSnapshot>): void }` used by the host.
- `widgetStateKey(parts)` - encodes each segment with `encodeURIComponent` and joins with `:`.
- `widgetInstanceStatePrefix(parts)` - the encoded app, workspace, and widget prefix used by `removeWidgetStates()`.

`WidgetStateService` in `widget-state.service.ts` is a shared singleton registered through `createSharedConfig()` in [tools/module-federation/shared.ts](../../../tools/module-federation/shared.ts):

- `states` and `connected` read the in-memory snapshot map and persistence-handler state.
- `connect(handler)` registers the host persistence handler and returns a disconnect callback.
- `hydrate(states)` replaces the map without writing to persistence.
- `stateFor(key)` and `selectState(key)` read one snapshot reactively.
- `update(key, snapshot)` sets one snapshot and calls the connected handler's `persist(next)`.
- `removeState(key)` removes one snapshot and persists.
- `removeWidgetStates(instance)` deletes every snapshot under the placement prefix and persists.
- `snapshotsForWidget(instance)` returns one placement's snapshots for diagnostics.
- `replace(states)` replaces the map without persisting for tests and helpers.
- `reportSaveError(message)` reports a host save result and `reset()` clears session state without writing.

## Widget-owned state with `PersistedWidgetState<T>`

`PersistedWidgetState<TState>` in `persisted-widget-state.ts` gives each widget a typed reactive slice:

```ts
const persisted = new PersistedWidgetState<CoreFilterWidgetState>({
    service: this.widgetState,
    key: () =>
        widgetStateKey({
            appId: this.identity.appId(),
            workspaceId: this.identity.workspaceId(),
            widgetId: this.identity.widgetId(),
            key: CORE_FILTER_STATE_KEY,
        }),
    schemaVersion: CORE_FILTER_STATE_SCHEMA_VERSION,
    parse: parseCoreFilterWidgetState,
    fallback: () => CORE_FILTER_DEFAULT_STATE,
});
```

- `state` is a computed signal that resolves the saved snapshot through `parse(state, schemaVersion)` and falls back to `fallback()` when no valid snapshot exists.
- `set(value)` and `update(updater)` write a typed snapshot envelope through `WidgetStateService.update()`.
- `reset()` removes the saved slice so the fallback applies again.
- The widget parser owns version checks and migrations; return `undefined` for unsupported or invalid data.
- Widget state must be a JSON-serializable object. Keep transient UI state in local signals and persist only state that should survive reload.
- `SharedStateService` remains a non-persisted host seed source. The effective precedence is valid persisted snapshot, then host seed, then widget default.
- Standalone remote previews have no connected host handler, so updates remain in-memory for the session.

## Host persistence flow

Showcase's `WidgetStateStore` connects a persistence handler that queues snapshot maps into a debounced RxJS write stream.
`WidgetStateStore.load()` loads `GET /api/me/widget-state` during session initialization after design system preferences and before workspace widgets mount, then calls `WidgetStateService.hydrate()`.
`WidgetStateStore` saves changed maps through `PUT /api/me/widget-state`, serializes writes, reports errors through `saveError` and `WidgetStateService.reportSaveError()`, and resets on logout.
`WorkspacePage.onRemoveWidget()` calls `WidgetStateStore.removeWidget({ appId, workspaceId, widgetId })`, which prunes every state slice for that placement.

## Backend contract

The local backend stores the map on each user's `widgetState` field, validates snapshot envelopes, and bounds key length, entry size, and total payload size.
Legacy `gridState` entries are migrated into `widgetState` during user-state normalization.
The backend requires an authenticated session, filters feature-gated slices from reads when the feature is disabled or read is denied, and validates feature-gated create, update, and delete changes on writes.
See [local-backend.md](../../../tools/local-backend/docs/local-backend.md) for endpoint, gating, and limit details and [state-management.md](../../../apps/showcase/docs/state-management.md) for showcase ownership.

## Grid state

Grid view state and column definitions are a widget-kit specialization of this system.
`@widget-kit/grid` owns `gridStateKey()`, the grid payload, sanitization, and `GridStateController`, which writes generic `WidgetStateSnapshot` entries to `WidgetStateService`.
See [grid-state.md](../../../libs/widget-kit/grid/docs/grid-state.md).
