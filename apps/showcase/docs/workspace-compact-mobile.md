# Compact Mobile Workbench

This document covers the compact workbench layout below the `lg` breakpoint and how the desktop grid and layouts stay compatible with it.
Desktop widget behavior lives in [workspace-widgets.md](./workspace-widgets.md), and mobile overlay conventions in [ADR 0006](../../../docs/adr/0006-showcase-shell-workbench-and-mobile.md).

## Layout switch

- Below the `lg` breakpoint (900px), `WorkspacePage` switches to compact mode using `DsMediaQueryService` and `dsBreakpointDownQuery("lg")`.
- In compact mode [workspace-compact-bar.ts](../src/app/features/workbench/components/workspace-compact-bar/workspace-compact-bar.ts) shows a navigation button and the active workspace, and [workspace-drawer.ts](../src/app/features/workbench/components/workspace-drawer/workspace-drawer.ts) wraps the workspace sidebar in an overlay drawer built from `ds-sidenav-container` in `over` mode.
- The sidebar scrolling layout toggle is not rendered in the compact drawer because the stack already scrolls.
- Above `lg`, the resizable sidebar, Gridster 12-column layout, drag handles and resize handles remain available.

## Stacked widget feed

- `WorkspaceGrid` switches to [workspace-grid-stack.ts](../src/app/features/workbench/components/workspace-grid/workspace-grid-stack/workspace-grid-stack.ts) in compact mode, which renders widgets as a vertically scrolling full-width stack inside the workspace grid area instead of Gridster, ordered by layout `y` then `x`.
- Each expanded stacked card derives its height from the saved row count through `widgetStackHeightForRows()` (clamped between `WIDGET_STACK_MIN_HEIGHT` and `WIDGET_STACK_MAX_HEIGHT`), and collapsed cards use `WIDGET_STACK_COLLAPSED_HEIGHT` while keeping full width and reorder controls.
- The persisted 12-column layout stays unchanged in compact mode, so desktop Gridster behavior and stored layouts stay compatible.
- Workspace admins reorder stacked widgets with move up and move down buttons; `WorkspaceGridStack` emits the new upper and lower widget pair and `WorkspaceGrid` swaps layouts through `findAvailableLayout` so the pair stays non-overlapping while other widgets keep their positions.
- The layout test for compact viewports runs at 800px wide.

## Compact menu, drag, and dialogs

- The widget menu renders docked to the workspace main area in compact mode, hiding menu-position drag and collapse controls.
- Dragging a widget item in compact mode makes the docked menu transparent so the stack and its drop overlay are visible, then restores it after the drop or cancellation; the item itself remains the touch drag source.
- `WorkspaceGridStack` acts as a whole-stack drop target in compact mode, and a stack drop uses the normal available-layout placement (see [workspace-widgets.md](./workspace-widgets.md) under Widget menu drag placement) rather than shifting existing card layouts.
- Dialogs use the responsive `ds-dialog` bottom-sheet presentation below `sm`; see [widget-dialogs.md](./widget-dialogs.md).
