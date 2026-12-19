# ADR 0012: Use Gridster2 and WorkbenchStore

## Status

Accepted

Amended by [ADR 0020](./0020-persist-showcase-state-in-backend.md) for backend persistence of workspace widget edits.

## Date

2026-12-18

## Scope

- `showcase`
- `widget`

## Context

Showcase workspaces display widgets and need users to add, remove, move, and resize them.
A grid layout with drag, resize, collision handling, and persisted positions within the session required either a dedicated grid library or custom layout code.
State also needed an owner that survives tab and workspace switches without becoming a global store.

## Decision

Use `angular-gridster2` for workspace widget layout with a 12-column grid, fixed row height, vertical scrolling, and bounded sizes from `widget-grid.constants.ts`.
Enable drag only from the `.widget-drag-handle` button through `draggable.ignoreContent`, and enable resize on the east, south, and southeast edges.
Store widget instance metadata, placement, and size in a route-provided `WorkbenchStore` in `apps/showcase/src/app/features/workbench/state/workbench/workbench.store.ts`.
Keep layout algorithms in pure helpers in `state/workbench/widget-layout.ts`, including clamping, initial packing, free-position search, and UUID generation.
Seed workspace widgets from `WORKSPACE_TABS` combined with discovered `WidgetCatalog` metadata, and keep edits for the route session only.
Provide add, edit, and remove flows through the widget menu and editor dialog, updating `SharedStateService` when widgets are added or removed.

## Alternatives considered

- **Build a custom CSS grid and drag-resize implementation** - rejected because collision handling, resize handles, and drag constraints are substantial and error-prone.
- **Use static CSS grid layout without drag or resize** - rejected because workspace customization is a core requirement.
- **Use absolute freeform positioning** - rejected because widgets would overlap unpredictably and lose responsive packing.
- **Store layout in the global app store or localStorage** - rejected because session layout belongs to the route and persistence was not requested yet.
- **Put layout logic inside the grid component** - rejected because pure helpers keep clamping and packing testable and reusable by the dialog and store.

## Consequences

- Users can drag, resize, add, edit, and remove widgets with gridster collision handling.
- Layout edits survive tab and workspace switches during the route session and reset on page reload.
- The workspace depends on `angular-gridster2`.
- Widget drag starts only from the handle so embedded controls remain interactive.
- Removing a widget clears its shared state entry.
- Layout persistence across reloads remains a future decision if needed.

## References

- [workspace-widgets.md](../../apps/showcase/docs/workspace-widgets.md)
- [state-management.md](../../apps/showcase/docs/state-management.md)
- `apps/showcase/src/app/features/workbench/state/workbench/workbench.store.ts`
- `apps/showcase/src/app/features/workbench/state/workbench/widget-layout.ts`
- Thread "Angular Gridster2 Workbench Widget Management"
