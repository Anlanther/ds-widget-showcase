# Widget Collapse and Maximize

Collapse and maximize are personal view actions that change what a user sees without mutating workspace layouts.
Both are available to every role and to locked widgets, stay independent of `manageWidgets` permissions, and never rewrite the saved `WidgetLayout`; see [workspace-widgets.md](./workspace-widgets.md) for layout management.

## Widget collapse

- Every host-owned workspace frame shows a header collapse toggle and forwards the collapse action directly to the host; the toggle stays available to every role and on locked widgets because collapse is a personal view preference rather than a layout mutation.
- Collapse is keyed per user by stable widget type ID through [widget-collapse.store.ts](../src/app/core/state/widget-collapse.store.ts), so collapsing one placement collapses every placement of that type across apps and workspaces, and newly placed widgets of that type start collapsed.
- `WorkspaceWidgetSlot` supplies `collapsible` and `collapsed` to the host frame, and the frame hides the toolbar, body and content while keeping the body mounted so widget state, data and subscriptions survive collapse and expand.
- `WorkspaceGrid` passes the collapsed flag through `WorkspaceWidgetSlot` and derives it in `WorkspaceWidgetView` from `WidgetCollapseStore.isCollapsed(widget.type)`, except that placements configured with `hideHeader` stay expanded; `WorkspaceGrid` and `WidgetFrame` disable effective collapse for headerless placements, which show visible content and no collapse toggle.
- In the desktop Gridster canvas, collapsed widgets render at a fractional row span sized to about header height (`WIDGET_COLLAPSED_HEIGHT`) for the current row pitch - `WIDGET_GRID_COLLAPSED_ROWS` in scrolling layouts and a pitch-derived span in fit layouts - with per-item `minItemRows` and `maxItemRows` matching it, while drag and resize are disabled and the expanded `WidgetLayout` stays untouched.
- Gridster layout change events for collapsed items are ignored so a programmatic one-row shrink never overwrites the saved expanded row count.
- Collapsing does not reflow other widgets; with `CompactType.None` the collapsed item simply occupies fewer rows until the user expands it or changes the layout.
- In the compact stack, collapsed cards use `WIDGET_STACK_COLLAPSED_HEIGHT` instead of `widgetStackHeightForRows()` while keeping full width and reorder controls; see [workspace-compact-mobile.md](./workspace-compact-mobile.md).

## Widget maximize

- Expanded Gridster workspace frames show a host-owned maximize control when the canvas enables maximize; the compact stack, collapsed widgets and headerless placements do not show the button.
- [workspace-grid-canvas.ts](../src/app/features/workbench/components/workspace-grid/workspace-grid-canvas/workspace-grid-canvas.ts) owns transient `maximizedWidgetId` state as a component-local signal; it is not persisted and resets when the canvas is destroyed by switching to compact mode, closing the tab or reloading.
- [maximized-bounds.ts](../src/app/features/workbench/components/workspace-grid/workspace-grid-canvas/maximized-bounds.ts) applies and clears the fixed-position CSS custom properties that pin the maximized slot to the visible canvas.
- A maximized widget keeps the same mounted component instance and fills the visible canvas area, while all other Gridster items stay mounted and hidden with `visibility: hidden`, `inert` and `aria-hidden`.
- Gridster drag, resize and layout-change events are disabled while maximized, and the saved `WidgetLayout` is never changed by maximize or restore.
- `WorkspaceWidgetSlot` passes effective collapsed false while maximized so the body stays expanded; restoring returns to the current collapse state.
- The frame hides the size readout, collapse toggle and drag handle while maximized while keeping edit and remove actions available for manageable placements.
- If a maximized widget's header is hidden through the widget editor, the frame keeps a floating restore action so the user can always exit maximize.
- Gridster uses top/left item positioning so the fixed-position maximized widget slot resolves against the viewport without competing with Gridster's inline item styles.
- Scroll layout mode pins the maximized widget to the visible canvas rather than the scrolled content height, and restore triggers Gridster relayout so item geometry and hit areas realign.

## Related code

- [widget-collapse.store.ts](../src/app/core/state/widget-collapse.store.ts) - per-user collapsed widget types and persistence.
- [workspace-grid-canvas.ts](../src/app/features/workbench/components/workspace-grid/workspace-grid-canvas/workspace-grid-canvas.ts) and [maximized-bounds.ts](../src/app/features/workbench/components/workspace-grid/workspace-grid-canvas/maximized-bounds.ts) - transient maximize state, Gridster relayout, and maximized bounds.
- [widget-grid.constants.ts](../src/app/features/workbench/constants/widget-grid.constants.ts) - `WIDGET_GRID_COLLAPSED_ROWS`, `WIDGET_COLLAPSED_HEIGHT` and `WIDGET_STACK_COLLAPSED_HEIGHT`.
- [widget-frame.md](../../../libs/widget-frame/docs/widget-frame.md) - frame collapse, maximize and header controls.
