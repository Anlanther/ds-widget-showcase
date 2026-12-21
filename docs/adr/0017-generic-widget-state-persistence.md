# ADR 0017: Generic Widget State Persistence

## Status

Accepted

## Date

2026-12-21

## Scope

- `widget`
- `showcase`
- `shared-state`
- `widget-kit`
- `local-backend`
- `state-management`

## Context

Showcase already persisted grid view state and column definitions through a dedicated `GridStateService`, `GridStateStore`, and `/api/me/grid-state` endpoint.
That design was generic over opaque snapshots, but every other widget still kept its state only in component signals or the non-persisted `SharedStateService` host seed map.
The user wanted any widget to be able to save arbitrary widget-owned state, with the widget managing its own logic, so newly generated widgets get the same capability without host changes.
Examples requested were `receive-message` saving received messages, `core-filter` saving the state of each active filter, and `core-grid` saving column order.
ADR 0010 rejected `localStorage` for application state and established the local backend as the persistence boundary for per-user state.
ADR 0006 established that `@widget-kit/grid` owns AG Grid payloads and controllers while `@shared-state/shared-state` owns generic state contracts.
A per-widget endpoint or host-owned schema map would require host and backend edits for every new widget, while letting widgets call `HttpClient` directly would bypass the host persistence ownership and session flow.
A second generic endpoint alongside `/api/me/grid-state` would duplicate hydration, pruning, reset, and payload-limit logic and leave two persisted state paths in the codebase.

## Decision

### Generic persisted widget state

- Store widget-owned persisted state in the local backend per signed-in user under `users[userId].widgetState`, exposed as `GET` and `PUT /api/me/widget-state`.
- Key each entry with `widgetStateKey({ appId, workspaceId, widgetId, key })`, encoding every segment with `encodeURIComponent` and joining with `:`, where `key` is a widget-local slice name such as `state` or `filters`.
- Enforce a generic snapshot envelope `{ schemaVersion: number, state: object }`; the backend validates key length, finite numeric version, object state, per-entry size, and total payload size, and never validates widget-specific fields.
- Allow any authenticated user to read and write their own widget state; widget state writes do not require workspace-admin capabilities.
- Keep widget state types, defaults, schema versions, parsers, migrations, and local keys inside each widget remote under `src/app/models/`, `src/app/constants/`, and `src/app/state/`.
- Add `WidgetStateService` to `@shared-state/shared-state` as a shared singleton replacing `GridStateService`; it owns the in-memory snapshot map, host `connect()` and `hydrate()` bridge, `stateFor()`, `selectState()`, `update()`, `removeState()`, `removeWidgetStates()`, `snapshotsForWidget()`, save-error reporting, and logout reset.
- Add `PersistedWidgetState<TState>` to `@shared-state/shared-state`; it resolves persisted state first, calls the widget parser with the saved schema version, falls back to a widget-provided fallback when parsing fails or no snapshot exists, and writes updated envelopes through `WidgetStateService`.
- Keep `SharedStateService` as non-persisted host seed state; persisted state takes precedence over the host seed, which takes precedence over the widget default, and an explicitly saved empty state such as cleared filters remains authoritative over a host seed.
- Add `WidgetStateStore` and `WidgetStatePersistence` to showcase; the store loads `/api/me/widget-state` after design system preferences during session initialization and OAuth callback completion before workspace widgets mount, connects the shared persistence handler, debounces and serializes `PUT` writes, exposes load and save errors, prunes all state for a widget placement on removal, and resets on logout.
- Rename the previous host-seed contract `WidgetStateSnapshot<TState>` to `WidgetStateSeed<TState>` so `WidgetStateSnapshot` is the generic persisted envelope.
- Keep standalone remote previews usable without a host persistence handler; widget state remains session-only there.

### Grid state migration

- Remove the dedicated `GridStateService`, `GridStateStore`, `GridStatePersistence`, `/api/me/grid-state` endpoint, and grid-state payload normalizer.
- Keep grid-specific keys, payload parsing, sanitization, and `GridStateController` inside `@widget-kit/grid`; `widgetStateKey` and `WidgetStateService` stay free of AG Grid types.
- Let `gridStateKey({ appId, workspaceId, widgetId, gridId })` delegate to `widgetStateKey` with `key: gridId`, preserving the existing encoded four-segment key so legacy grid snapshots keep resolving.
- Migrate legacy `gridState` entries from the local backend state file into `widgetState` during user-state normalization.
- Have `GridStateController` call the generic `WidgetStateService`, and prune grid and non-grid widget state together through `WidgetStateStore.removeWidget()`.

### Widget examples and generator

- Persist `receive-message` subscriptions and received messages, capped at the existing 40-message history limit, with a widget-owned parser and clear behavior.
- Persist `core-filter` active filters, falling back to the existing host mock fixture or default only when no valid saved state exists.
- Route `core-grid` column order, visibility, definitions, and view state through the generic widget state store using `GridStateController`.
- Update the widget generator to scaffold a widget state interface, default state, schema version, state key, component-provided store, and a persisted state example so new widgets gain the capability by default.

## Alternatives considered

- **Add per-widget endpoints and host normalizers** - rejected because every new persisted widget would require backend, host store, and docs edits.
- **Let widgets inject `HttpClient` and call `/api` directly** - rejected because showcase owns backend access, session handling, hydration order, debouncing, and pruning; standalone previews and remotes would duplicate transport.
- **Persist all component signals automatically** - rejected because transient UI state, drafts, loading flags, and error state should not survive reloads; widgets must opt in with explicit serializable schemas.
- **Keep `/api/me/grid-state` alongside `/api/me/widget-state`** - rejected because it duplicates hydration, save queues, pruning, reset, and backend limits and leaves two persisted state paths.
- **Move AG Grid payload helpers into shared-state** - rejected by ADR 0006; shared-state stays widget-agnostic while widget-kit owns grid payloads and sanitization.
- **Host-owned schemas and type guards** - rejected because it couples the host and shared-state to every widget and breaks independent widget deployment.
- **Use `localStorage` or `sessionStorage`** - rejected by ADR 0010 because application state belongs in the authenticated backend persistence layer.
- **Delete the host mock seed service** - deferred; `SharedStateService` and `testing-utils` remain as non-persisted fallback seeds while persisted state is authoritative when present.

## Consequences

### Positive

- Every widget has one generic mechanism for persisting arbitrary widget-owned state without host edits or new endpoints.
- New widgets receive a working persisted-state scaffold from the generator and follow one documented ownership pattern.
- Grid state and non-grid widget state share one hydration path, save queue, error surface, prune flow, and logout reset.
- The backend stores opaque envelopes and cannot drift from widget-specific schemas, while size and shape limits still protect stored state.
- Existing grid snapshots keep their keys and migrate from the legacy `gridState` field during local state normalization.

### Negative

- The local backend user state adds a second generic map beside the existing host-owned resources and requires a legacy `gridState` migration.
- Widget state duplicates JSON object serialization and size limits; large histories are bounded per widget rather than by backend domain validation.
- Invalid or newer-version snapshots fall back to seed or default until the widget updates them, which can make an incompatible saved state appear reset.
- `GridStateService` and grid-state-specific host files are removed, so existing imports, tests, debug bridge usage, and docs must migrate to the generic names.

### Neutral

- Persisted state is user-scoped and per widget placement; removing a widget prunes all slices for that placement in one operation.
- `receive-message` persists what it received while mounted; messages published while the widget was unmounted are not captured unless a future shared server-side message log is added.
- `core-filter` preserves the existing mock fixture as a fallback seed but saved state, including an empty filter set, wins over the seed.

## References

- [state-management.md](../../apps/showcase/docs/state-management.md)
- [widget-state-persistence.md](../../libs/shared-state/docs/widget-state-persistence.md)
- [grid-state.md](../../libs/widget-kit/grid/docs/grid-state.md)
- [local-backend.md](../../tools/local-backend/docs/local-backend.md)
- [ADR 0006: Shared Widget Libraries and Grid Toolkit](./0006-shared-widget-libraries-and-grid-toolkit.md)
- [ADR 0010: State Management, Persistence, and Debugging](./0010-state-management-persistence-and-debugging.md)
- [ADR 0011: Authentication, Access, and Roles](./0011-authentication-access-and-roles.md)
- `.agents/skills/state-management/SKILL.md`
- `libs/shared-state/src/lib/widget-state.service.ts`
- `libs/shared-state/src/lib/persisted-widget-state.ts`
- `apps/showcase/src/app/core/state/widget-state.store.ts`
- `tools/local-backend/user-routes.mjs`
