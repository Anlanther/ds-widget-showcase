# ADR 0022: Saved Filter Snapshots Per Widget Placement

## Status

Accepted

## Date

2027-01-02

## Scope

- `widget`
- `state`
- `testing`
- `documentation`

## Context

The `core-filter` widget persists one active filter set under the widget state key `filters`.
Users need named snapshots of all active filters so they can switch between saved filter configurations and update them while active.
Snapshots belong to one user and one widget placement, and widget state pruning removes state when a placement is removed.
Changing the existing `filters` schema would require migrating existing persisted filter state for no benefit.
Snapshot interaction needs explicit create, switch, update, delete, and discard behavior without hiding whether filters changed after the active snapshot was saved.
The existing Storybook host and widget contract had no way to story-drive feature permission or read-only states and no fixture pattern for persisted slices.

## Decision

- Store snapshots per widget placement in a second persisted widget-state slice keyed `snapshots` with schema version `1`, while keeping the `filters` slice and schema version `1` unchanged.
- Model each snapshot with a stable id, trimmed name, cloned filter values, and created and updated ISO timestamps.
- Capture only active filters and their values in snapshots; exclude transient UI such as panel expansion state.
- Limit snapshots to 25 per placement, names to 60 characters, require non-empty names and case-insensitive uniqueness per placement, and use `DateService` for timestamps.
- Track an active snapshot id, compare current filters deeply against the active snapshot to derive a dirty state, and enable Update only while active and dirty.
- Make creating a snapshot set it active, switching and detaching apply or keep filters as specified, require confirmation when switching while dirty, and clear the active selection when deleting the active snapshot while keeping current filters.
- Represent snapshots in the widget UI with `ds-select`, `ds-button`, `ds-dialog`, and `ds-input`, hiding snapshot controls in host dialogs, when the feature is disabled or read denied, or when host readOnly blocks writes.
- Extend the shared Storybook widget host inputs and fixture providers to support `readOnly`, `features`, and seeded persisted widget state slices.

## Alternatives considered

- **Extend the existing `filters` slice schema and migrate version 1 state** - rejected because a separate additive slice needs no migration and keeps existing filter persistence untouched.
- **Store snapshots as one persisted key per snapshot** - rejected for now because listing requires key scanning and backend gating would need additional key conventions; one bounded slice is simpler for 25 snapshots.
- **Store snapshots globally across placements or on the backend as shared records** - rejected because placement-isolated per-user state matches widget state ownership; sharing can be added later as a separate owner and API.
- **Auto-apply snapshots without an active selection or dirty indicator** - rejected because users need to know whether edits are saved to the active snapshot and when switching discards changes.
- **Store snapshots in transient component state** - rejected because snapshots must survive reload through the existing widget-state persistence layer.
- **Show snapshots when the widget renders in a host dialog** - rejected because dialog widget state is transient and pruned on close, so saved snapshots would disappear.
- **Update snapshot fixtures and capability states only in widget-local tests** - rejected because permission and read-only states need Storybook coverage and host story inputs lacked feature access.

## Consequences

- Removing a widget placement prunes both filter and snapshot state for that placement.
- Snapshot creation and updates store small bounded payloads well inside the backend widget-state size limits.
- Reload restores both the last active filters and the snapshot collection with active id and dirty detection.
- Backend feature enforcement distinguishes snapshot operations from active snapshot id changes and placement pruning.
- Future grid and chart saved-view features can reuse the active, dirty, bounded collection pattern and later promote a shared widget-kit saved views package.
- `core-filter` metadata declares state schema version `2` and host contract range `^2.1.0` because its persisted state contract and host feature input changed.

## References

- [ADR 0003](./0003-widget-remotes-contract-and-interop.md)
- [ADR 0004](./0004-shared-widget-libraries-and-toolkits.md)
- [ADR 0007](./0007-state-persistence-auth-and-app-catalog.md)
- [ADR 0021](./0021-widget-feature-permissions-and-backend-state-enforcement.md)
- [core-filter.md](../../apps/widgets/core/data-discovery/core-filter/docs/core-filter.md)
- [widget-state-persistence.md](../../libs/shared-state/docs/widget-state-persistence.md)
- `apps/widgets/core/data-discovery/core-filter/src/app/state/core-filter.store.ts`
- `apps/widgets/core/data-discovery/core-filter/src/app/state/core-filter-snapshots.ts`
- `apps/widgets/core/data-discovery/core-filter/src/app/components/snapshot-controls/snapshot-controls.ts`
