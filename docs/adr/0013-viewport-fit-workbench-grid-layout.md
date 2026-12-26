# ADR 0013: Viewport-Fit Workbench Grid Layout

## Status

Accepted

The mobile stacking and narrow-width no-scrollbar consequences are superseded by [ADR 0018: Mobile and Touch Support](./0018-mobile-and-touch-support.md) for compact viewports below `lg`.
The upward-compaction and always-viewport-fit no-scroll parts are superseded by [ADR 0034: Free Workbench Placement and Optional Scrolling Layouts](./0034-free-workbench-placement-and-optional-scrolling-layouts.md); viewport-fit remains the default per workspace.

## Date

2026-12-21

## Scope

- `showcase`
- `workbench`
- `shell`
- `grid`

## Context

The workspace sidebar collapses and resizes by changing its flex width, but `WorkspaceGrid` only recalculated Gridster when a hidden grid became active, and Gridster itself only listens to window resize events.
Collapsing the sidebar therefore grew the grid container while leaving widget widths at their previous pixel values until a window resize occurred.
The shell also switched to `height: auto` below the `lg` breakpoint while the workspace main area used `overflow: visible` and the grid wrapper kept `min-height: 480px`, so the workspace could grow taller than the viewport.
Gridster used `GridType.VerticalFixed` with a fixed 72 pixel row height and `scrollVertical` overflow, so a 10-row workspace in an 811 pixel grid was 864 pixels tall and showed a vertical scrollbar.
Dragging a widget to the bottom snapped row counts with `Math.ceil`, overshooting the available height by a row and creating the scrollbar even when the user intended the widget to fill the workspace.
The user wants collapsed-sidebar widgets to fill the workspace width, the workspace to stay exactly the height of the screen, and no scrollbar when widgets fill the available height.

## Decision

### Grid container resize handling

- Observe the `WorkspaceGrid` host with `ResizeObserver`, coalesce callbacks with `requestAnimationFrame`, and call `gridster.api.resize()` when the measured size changes.
- Keep the existing activation recalculation for hidden-to-visible grid switches, ignore zero-sized hidden measurements, and disconnect observers and cancel frames on destroy.

### Viewport-fit grid sizing

- Use `GridType.Fit` so Gridster distributes columns and rows across the measured workspace instead of applying fixed row pixel heights and vertical scrolling.
- Derive `minRows` from the measured grid height and the existing 72 pixel target row height plus margin, so sparse layouts keep near-target row proportions while denser row counts shrink to fit the container.
- Disable Gridster mobile stacking with `mobileBreakpoint: 0`, disable `scrollToNewItems`, and keep persisted layouts in row and column units so stored data stays unchanged.
- Keep the 12-column width model, drag and resize behavior, and widget size bounds; upward compaction was later superseded by [ADR 0034](./0034-free-workbench-placement-and-optional-scrolling-layouts.md).

### Fixed viewport shell and workspace constraints

- Keep the shell host at `100dvh` with `overflow: hidden` at every breakpoint instead of switching to auto height below `lg`.
- Keep the workspace main area and grid wrappers constrained with `min-height: 0` and `overflow: hidden`, and remove the grid's `480px` minimum height so the workspace occupies the remaining viewport height.
- Keep the sidebar scrollable internally on short or stacked layouts so it cannot expand the workspace.

### Decision record relationship

- This supersedes the Gridster fixed-row-height and vertical-scrolling part of [ADR 0009](./0009-showcase-shell-and-workbench.md) while preserving the rest of the workbench decisions.

## Alternatives considered

- **Keep `GridType.VerticalFixed` and only add the `ResizeObserver`** - rejected because fixed row pitch still overflows whenever the row count does not divide the available height and still creates a scrollbar.
- **Clamp rows to the visible fixed-height row count** - rejected because it leaves a gap at the bottom, prevents a widget from truly filling the available height, and can hide persisted layouts that use more rows.
- **Hide overflow on the fixed-height grid** - rejected because widgets past the bottom would be clipped and unreachable.
- **Keep internal Gridster scrolling but suppress its scrollbar visually** - rejected because the workspace requirement is a fixed screen-height layout without scrolling, not merely hidden scroll affordances.
- **Scale the grid with CSS transforms** - rejected because it distorts text and pointer mapping during drag and resize interactions.
- **Let Gridster's mobile mode stack widgets vertically** - rejected because it reintroduces vertical scrolling within the fixed-height workspace at narrow widths.

## Consequences

### Positive

- Collapsing or drag-resizing the sidebar recalculates widget widths immediately, and widgets fill the available workspace width.
- The shell, workspace, and grid stay within the viewport height at desktop and responsive widths, with no document or Gridster scrollbar.
- Dragging a widget to the bottom fits the available height instead of overshooting by one fixed-height row.
- Sparse layouts keep row proportions close to the previous 72 pixel target through the height-derived minimum row count, and existing persisted row and column layouts remain compatible.

### Negative

- Dense layouts compress row heights to stay inside the viewport instead of scrolling, so very tall row counts make widgets shorter.
- Gridster mobile stacking is disabled, so narrow viewports keep the 12-column dashboard layout instead of switching to a stacked scroll list.
- The workbench no longer has fixed 72 pixel row heights, and ADR 0009's Gridster sizing decision is superseded by this record.

### Neutral

- The grid observes container dimensions instead of relying only on window resize and activation effects.
- Regression coverage in `tests/shell/workbench-layout.spec.ts` verifies sidebar collapse width filling, fixed viewport height at desktop and responsive widths, and resizing to full height without a scrollbar.

## References

- [ADR 0009: Showcase Shell and Workbench](./0009-showcase-shell-and-workbench.md)
- [workspace-widgets.md](../../apps/showcase/docs/workspace-widgets.md)
- `apps/showcase/src/app/features/workbench/components/workspace-grid/workspace-grid.ts`
- `apps/showcase/src/app/features/workbench/components/workspace-grid/workspace-grid.html`
- `apps/showcase/src/app/features/workbench/components/workspace-grid/workspace-grid.scss`
- `apps/showcase/src/app/features/workbench/constants/widget-grid.constants.ts`
- `apps/showcase/src/app/features/workbench/workspace-page.scss`
- `apps/showcase/src/app/shell/shell.scss`
- `tests/shell/workbench-layout.spec.ts`
