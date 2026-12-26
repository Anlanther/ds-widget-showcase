# ADR 0034: Free Workbench Placement and Optional Scrolling Layouts

## Status

Accepted

This supersedes the upward-compaction and always-viewport-fit no-scroll parts of [ADR 0013](./0013-viewport-fit-workbench-grid-layout.md) while keeping viewport-fit as the default workspace layout mode.

## Date

2026-12-26

## Scope

- `showcase`
- `workbench`
- `grid`
- `workspace-catalog`
- `local-backend`

## Context

The viewport-fit workspace grid used `GridType.Fit` with `CompactType.CompactUp`.
Expanding the browser height increased the minimum row count and exposed empty rows at the bottom of the grid.
Gridster's upward compaction then pulled a dragged widget back to the topmost available row during drag preview and layout recalculation, so users could not drag a widget lower into the newly exposed space.

Users also need an optional scrolling layout where widgets keep fixed row heights and can extend below the viewport.
The layout choice belongs to a workspace rather than a single user because every workspace is shared catalog configuration.
Only workspace admins may change shared workspace configuration, it must persist with the workspace record, and the compact mobile stack already scrolls so the desktop control must not appear in the compact drawer.

## Decision

### Free placement in the workspace grid

- Use `CompactType.None` for workspace grids so drag and drop honors intentional vertical gaps and accepts positions in newly exposed lower rows.
- Keep `pushItems` enabled so widgets still cannot overlap and neighbors still move during drag and resize.
- Keep saved layouts in row and column units, with no data migration; new layouts become directly authoritative instead of being compacted upward.

### Per-workspace layout mode

- Add `layoutMode: "fit" | "scroll"` to the shared workspace catalog record, with `"fit"` as the default for new, existing, and seeded workspaces.
- Persist the field through the workspace catalog endpoints and preserve it when workspace metadata is edited.
- Read the mode from the active workspace's `WorkspaceConfig`, which is derived from the catalog-backed tab, rather than adding per-user or route-scoped layout preference state.
- Only users with the `manageWorkspaces` capability can change the mode through the sidebar toggle; other users see the current value disabled, and the backend continues to reject unauthorized workspace updates with `403`.

### Fit and scroll grid modes

- Fit mode remains the default and keeps `GridType.Fit`, viewport-height fitting rows, and the fixed shell without internal scrolling.
- Scroll mode uses `GridType.VerticalFixed` with the 72 pixel fixed row height, the same 12-column model, margins, widget bounds, drag handles, resize handles, and pushing behavior.
- Scroll mode scrolls vertically inside the workspace grid area while the shell, workspace page, sidebar, and widget frames stay fixed to the viewport.
- Switching modes reflows the same stored row and column layout without rewriting it.
- The sidebar control is hidden in compact mobile mode because `WorkspaceGridStack` already scrolls vertically.

## Alternatives considered

- **Keep upward compaction and only adjust viewport sizing** - rejected because Gridster's drag preview and layout recalculation pull the dragged item back to the highest free row whenever a gap is available, which is the reported bug.
- **Use downward compaction instead** - rejected because it would block intentional upward placement and simply reverse the same restriction.
- **Store the layout mode as a per-user or route-scoped preference** - rejected because the user requires the setting to be saved per workspace as shared workspace configuration and survive reloads through the backend catalog.
- **Let all users toggle the shared workspace mode** - rejected because shared workspace configuration remains admin-managed and capability-gated.
- **Make scrolling the only layout** - rejected because viewport-fit remains the default workbench layout and existing fixed-viewport behavior must stay available per workspace.
- **Show the toggle in the compact drawer** - rejected because the compact stacked feed already scrolls and the desktop Gridster mode does not apply there.

## Consequences

### Positive

- Dragging widgets into lower rows works at short, standard, and tall viewport heights.
- Each workspace can choose between viewport-fit and fixed-row scrolling layouts, and the choice persists with the shared workspace catalog.
- Admins can update the setting from the sidebar while non-admins see the current state without being able to change shared configuration.
- Existing saved layouts remain compatible because positions and sizes remain row and column values.

### Negative

- Fit mode no longer collapses vertical gaps automatically, so saved positions and gaps are displayed as stored.
- Scroll mode can place widgets below the viewport, so users must scroll the workspace grid to reach them.
- The layout mode is shared per workspace, so an admin changing it affects every user of that workspace.

### Neutral

- The 72 pixel fixed row height is reused for scroll mode through `WIDGET_GRID_FIXED_ROW_HEIGHT`.
- Regression coverage in `tests/shell/workbench-layout.spec.ts`, `tests/catalog/app-catalog.spec.ts`, and `tests/shell/mobile.spec.ts` covers expanded-viewport drag placement, fixed-row scrolling, per-workspace persistence, admin enforcement, and hidden compact controls.

## References

- [ADR 0013: Viewport-Fit Workbench Grid Layout](./0013-viewport-fit-workbench-grid-layout.md)
- [ADR 0018: Mobile and Touch Support](./0018-mobile-and-touch-support.md)
- [ADR 0019: Admin-Managed App and Workspace Catalog](./0019-admin-managed-app-and-workspace-catalog.md)
- [workspace-widgets.md](../../apps/showcase/docs/workspace-widgets.md)
- [state-management.md](../../apps/showcase/docs/state-management.md)
- `apps/showcase/src/app/features/workbench/components/workspace-grid/workspace-grid-canvas/gridster-options.ts`
- `apps/showcase/src/app/features/workbench/components/workspace-sidebar/workspace-sidebar.ts`
- `apps/showcase/src/app/features/workbench/workspace-page.ts`
- `tools/local-backend/catalog.mjs`
- `tools/local-backend/catalog-workspace-routes.mjs`
- `tests/shell/workbench-layout.spec.ts`
