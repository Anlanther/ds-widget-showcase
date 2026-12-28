# Workspace Widgets

Showcase renders every workspace's widgets on an angular-gridster2 grid with drag and resize support.
The workspace sidebar, workspace management, and floating widget menu live in [workspace-sidebar.md](./workspace-sidebar.md), while state lifetime and persistence live in [state-persistence.md](./state-persistence.md).
[workspace-page.ts](../src/app/features/workbench/workspace-page.ts) renders the active workspace tab and composes the workspace navigation, grids, widget menu, drag ghost, and editor dialogs.
[workspace-sidebar.ts](../src/app/features/workbench/components/workspace-sidebar/workspace-sidebar.ts) owns the adjustable, collapsible workspace sidebar, its action section, and the admin-only scrolling layout toggle.
[workspace-compact-bar.ts](../src/app/features/workbench/components/workspace-compact-bar/workspace-compact-bar.ts) renders the compact workspace header with the active workspace and drawer trigger.
[workspace-drawer.ts](../src/app/features/workbench/components/workspace-drawer/workspace-drawer.ts) wraps the workspace sidebar in the compact overlay drawer with its header and close control.
[workspace-grid.ts](../src/app/features/workbench/components/workspace-grid/workspace-grid.ts) owns access filtering, widget view composition, layout persistence callbacks, and switching between the compact stack and desktop canvas.
[workspace-grid-canvas.ts](../src/app/features/workbench/components/workspace-grid/workspace-grid-canvas/workspace-grid-canvas.ts) owns the Gridster canvas, its options, host size observation, layout change events, and transient widget maximize state.
[workspace-grid-stack.ts](../src/app/features/workbench/components/workspace-grid/workspace-grid-stack/workspace-grid-stack.ts) owns the compact stacked widget feed, card height, and move up and move down controls.
[workspace-widget-slot.ts](../src/app/features/workbench/components/workspace-grid/workspace-widget-slot/workspace-widget-slot.ts) renders the shared loading state or `RemoteWidget` for both the stack and the canvas.
[remote-widget.ts](../src/app/features/workbench/components/remote-widget/remote-widget.ts) wraps the loaded remote content in the host-owned `app-widget-frame` from [@widget-frame/widget-frame](../../../libs/widget-frame/docs/widget-frame.md), including placement chrome, metadata badge, loading/error states, and frame actions.
It passes only the content contract as the single `host` input, including identity and `onAction`, and forwards optional `dialog` context only when present so host-owned widget dialogs can render a remote widget without changing workspace placements.
The host resolves `hideHeader` and `transparentBackground` from the placement override, then the widget metadata `frame` default, then `DEFAULT_WIDGET_FRAME_CONFIG`.
[widget-menu.ts](../src/app/features/workbench/components/widget-menu/widget-menu.ts) owns the floating, movable widget menu opened from the workspace sidebar, including widget metadata, access filtering, placed counts, retry, click additions, and drag placement sources.
[widget-editor-dialog.ts](../src/app/features/workbench/components/widget-editor-dialog/widget-editor-dialog.ts) owns the add and edit dialog for widget metadata and size.
[workspace-editor-dialog.ts](../src/app/features/workbench/components/workspace-editor-dialog/workspace-editor-dialog.ts) owns the add and edit dialog for workspace catalog metadata.
[workspace-delete-dialog.ts](../src/app/features/workbench/components/workspace-delete-dialog/workspace-delete-dialog.ts) owns the workspace deletion confirmation dialog.

## Widget metadata and layout

- Widget-level metadata is defined by `WidgetMetadata` in [widget-metadata.ts](../../../libs/shared-state/src/lib/widget-metadata.ts) with `type`, `name`, `description`, `category`, `tags`, `icon`, `iconTone`, `defaultCols`, `defaultRows`, optional `publishes` and `subscribes` versioned interop wire values, optional `hostContractRange`, `requiredSingletons` and `stateSchemaVersion` release compatibility fields, and an optional `frame` default with boolean `hideHeader` and `transparentBackground` values.
- Widget metadata `frame` defaults are copied into release descriptors and deployed catalogue entries, and the host resolves effective frame configuration as placement override, then widget metadata default, then the global default of both values `false`.
- Every widget remote defines its metadata in `src/app/constants/<widget-name>.metadata.ts` and exposes it as a default export through `./Metadata` in its `module-federation.config.ts`.
- [widget-catalog.ts](../src/app/core/federation/widget-catalog.ts) reads the manifest containers at runtime, loads each `./Metadata` expose with `loadRemote`, validates it with `isWidgetMetadata`, and exposes the discovered entries through a `resource()`. In deployed catalogue mode it uses data-only metadata from the active release catalogue instead, and disabled entries are omitted from the widget menu and render a `widget-unavailable` placeholder while preserving placement and persisted state.
- Capability grouping is not part of compiled `WidgetMetadata`; the catalog supplies `domainId`, `widgetGroupId` and `widgetGroupName` from host discovery, as described in [module-federation.md](./module-federation.md).
- Adding a new widget remote does not require editing a static kind list, remote mapping, or workspace tab metadata in showcase.
- Workspace widget instances carry `WidgetInstanceMetadata` in [workbench.model.ts](../src/app/features/workbench/models/workbench.model.ts) with `uuid`, `name`, `description`, and `tags`, plus an optional placement `frame` override that is persisted with the workspace widget and omitted when it matches the widget-type default.
- Added and seeded widget instances start from their widget metadata, then editable instance metadata stays independent per workspace widget.
- `metadata.name` and `metadata.description` map to the host-owned frame title and subtitle; workspace frames show the instance title and metadata description.
- `metadata.tags`, `metadata.badge`, `layout.cols`, `layout.rows`, and the role-and-lock-derived `manageable` flag map to the host-owned frame chrome; widgets do not receive frame chrome fields.
- `metadata.uuid` is the widget instance identity passed as `host().widgetId` to remote widgets and used as the shared and persisted widget state key.
- `WidgetLayout` stores the gridster `x`, `y`, `cols`, and `rows` for the widget instance.
- App tabs open from catalog app cards, and their widgets are ensured from catalog workspace `widgetTypes` definitions after persisted workspace widgets and widget catalog metadata are ready; metadata, icon, and default size come from the widget remote metadata.
- [widget-grid.constants.ts](../src/app/features/workbench/constants/widget-grid.constants.ts) defines the 12-column grid bounds, target row height, margin, computed minimum rows for the available grid height, and size limits shared by the grid and dialog.

## Widget menu drag placement

- [widget-placement-drag.store.ts](../src/app/features/workbench/state/widget-placement-drag/widget-placement-drag.store.ts) is provided by `WorkspacePage` and owns the transient active drag source, pointer position, registered drop targets, and resolved preview for one workspace tab; it is never persisted.
- Mouse, touch, and pen users drag a visible menu item directly after a small movement threshold, while a click or tap still adds the widget to the workspace.
- `WidgetPlacementDragStore` delegates pointer coordinates to the active workspace grid target. `WorkspaceGridCanvas` resolves desktop cells from Gridster's column and row geometry, including the current scroll offset in scrolling layouts, while `WorkspaceGridStack` acts as a whole-stack drop target in compact mode.
- The preview uses the same placement calculation as the commit: the widget's default size is clamped to the 12-column grid, edge drops clamp to the largest valid top-left position, and drops over occupied space resolve to the nearest available legal cell through `findNearestAvailableLayout()`.
- `WorkbenchStore.addWidgetFromDefinition()` accepts an optional preferred position for dropped widgets and persists through the existing save queue; dropped instances receive normal UUIDs, metadata, and placed counts.
- Releasing outside the workspace, pressing Escape, or a pointer cancel clears the drag session without adding a widget. Dragging requires `manageWidgets`, locked entries cannot be dragged, and hidden entries remain absent from the menu.
- In compact mode the docked menu becomes transparent while dragging so the stack and its drop overlay are visible, then restores after the drop or cancellation. A stack drop uses the normal available-layout placement rather than shifting existing card layouts.

## Widget collapse

- Every host-owned workspace frame shows a header collapse toggle and forwards the collapse action directly to the host; the toggle remains available to every role and on locked widgets because collapse is a personal view preference rather than a layout mutation.
- Collapse is keyed per user by stable widget type ID through `WidgetCollapseStore`, so collapsing one placement collapses every placement of that type across apps and workspaces, and newly placed widgets of that type start collapsed.
- `WorkspaceWidgetSlot` supplies `collapsible` and `collapsed` to the host frame, and the frame hides the toolbar, body, and content while keeping the body mounted so widget state, data, and subscriptions survive collapse and expand.
- When a placement hides its frame header, effective collapse is disabled in both `WorkspaceGrid` and `WidgetFrame`, so the placement stays expanded with visible content and no collapse toggle.
- `WorkspaceGrid` passes the collapsed flag through `WorkspaceWidgetSlot` and derives it in `WorkspaceWidgetView` from `WidgetCollapseStore.isCollapsed(widget.type)`, except that placements configured with `hideHeader` stay expanded.
- In the desktop Gridster canvas, collapsed widgets render at the fractional `WIDGET_GRID_COLLAPSED_ROWS` span (about header height, `WIDGET_COLLAPSED_HEIGHT`) with per-item `minItemRows` and `maxItemRows` matching it, while drag and resize are disabled and the expanded `WidgetLayout` stays untouched.
- Gridster layout change events for collapsed items are ignored so a programmatic one-row shrink never overwrites the saved expanded row count.
- Collapsing does not reflow other widgets; with `CompactType.None` the collapsed item simply occupies fewer rows until the user expands it or changes the layout.
- In the compact stack, collapsed cards use `WIDGET_STACK_COLLAPSED_HEIGHT` instead of `widgetStackHeightForRows()` while keeping full width and reorder controls.

## Widget maximize

- Expanded Gridster workspace frames show a host-owned maximize control when the canvas enables maximize; the compact stack, collapsed widgets, and headerless placements do not show the button.
- Maximize is a personal view action available to every role and to locked widgets, and it stays independent of layout management permissions.
- `WorkspaceGridCanvas` owns transient `maximizedWidgetId` state as a component-local signal; it is not persisted, and it resets when the canvas is destroyed by switching to compact mode, closing the tab, or reloading.
- A maximized widget keeps the same mounted component instance and fills the visible canvas area, while all other Gridster items stay mounted and hidden with `visibility: hidden`, `inert`, and `aria-hidden`.
- Gridster drag, resize, and layout-change events are disabled while maximized, and the saved `WidgetLayout` is never changed by maximize or restore.
- `WorkspaceWidgetSlot` passes effective collapsed false while maximized so the body stays expanded; restoring returns to the current collapse state.
- The frame hides the size readout, collapse toggle, and drag handle while maximized while keeping edit and remove actions available for manageable placements.
- If a maximized widget's header is hidden through the widget editor, the frame keeps a floating restore action so the user can always exit maximize.
- Gridster uses top/left item positioning so the fixed-position maximized widget slot resolves against the viewport without competing with Gridster's inline item styles.
- Scroll layout mode pins the maximized widget to the visible canvas rather than the scrolled content height, and restore triggers Gridster relayout so item geometry and hit areas realign.

## Compact mobile workbench

- Below the `lg` breakpoint (900px), `WorkspacePage` switches to compact mode using `DsMediaQueryService` and `dsBreakpointDownQuery("lg")`.
- In compact mode `WorkspaceCompactBar` shows a navigation button and the active workspace, and `WorkspaceDrawer` renders the workspace sidebar inside an overlay drawer built from `ds-sidenav-container` in `over` mode.
- `WorkspaceGrid` switches to `WorkspaceGridStack` in compact mode, which renders widgets as a vertically scrolling full-width stack inside the workspace grid area instead of Gridster, ordered by layout `y` then `x`.
- Each expanded stacked card derives its height from the saved row count through `widgetStackHeightForRows()`, collapsed cards use `WIDGET_STACK_COLLAPSED_HEIGHT`, and both keep the persisted 12-column layout unchanged, so desktop Gridster behavior and stored layouts stay compatible.
- Workspace admins can reorder stacked widgets with move up and move down buttons; `WorkspaceGridStack` emits the new upper and lower widget pair and `WorkspaceGrid` swaps layouts through `findAvailableLayout` so the pair stays non-overlapping while other widgets keep their positions.
- The widget menu renders docked to the workspace main area in compact mode, hiding menu-position drag and collapse controls, and dialogs use the responsive `ds-dialog` bottom-sheet presentation below `sm`.
- Dragging a widget item in compact mode temporarily hides the docked menu so the compact stack and its drop overlay are visible, while the item itself remains the touch drag source.
- Above `lg`, the existing resizable sidebar, Gridster 12-column layout, drag handles, and resize handles remain; the sidebar scrolling layout toggle is not rendered in the compact drawer because the stack already scrolls.
- Compact viewports use the mobile stacked layout instead of the desktop Gridster layout; see [ADR 0006](../../../docs/adr/0006-showcase-shell-workbench-and-mobile.md).

## Widget dialogs

- Widgets open another widget in a host-owned resizable dialog through `HostCommandType.WidgetDialogOpen`, targeting the widget by its stable `widgetType`; the host resolves it through `WidgetCatalog` and renders it with `RemoteWidget`.
- Dialog instances use transient `dialog:<uuid>` identities, remember resized dimensions for the shell session by app and widget type, and prune their transient widget state when the dialog closes.
- Dialogs stack, close on the active app tab or workspace change, remain bottom sheets below `sm`, and never reuse workspace placement IDs; see [widget-dialogs.md](./widget-dialogs.md).

## Keep-alive and grid behavior

- [shell.html](../src/app/shell/shell.html) renders every open workspace tab's `WorkspacePage` at once and hides inactive tabs with `hidden` and `inert`, including while the Apps page (Directory or My apps view) or the Compositions page is active.
- [workspace-page.html](../src/app/features/workbench/workspace-page.html) renders a `WorkspaceGrid` for every workspace and hides inactive grids with `hidden` and `inert`.
- `WorkspacePage` receives a `visible` input from the shell and combines it with the selected workspace ID to drive `WorkspaceGrid`'s `active` input.
- Switching tabs or workspaces toggles visibility instead of destroying widgets, so widgets stay mounted, keep local state, and stay subscribed to the workspace or app-wide channel.
- [workspace-grid-canvas.ts](../src/app/features/workbench/components/workspace-grid/workspace-grid-canvas/workspace-grid-canvas.ts) observes its host size with `ResizeObserver`, coalesces recalculation with `requestAnimationFrame`, and calls `gridster.api.resize()` so sidebar collapse, sidebar drag-resize, and viewport changes update column widths and item positions.
- In compact mode [workspace-grid-stack.ts](../src/app/features/workbench/components/workspace-grid/workspace-grid-stack/workspace-grid-stack.ts) renders the stacked widget feed and emits reorder intents, and [workspace-grid.ts](../src/app/features/workbench/components/workspace-grid/workspace-grid.ts) swaps the pair layouts through `findAvailableLayout` while skipping Gridster; the layout test for compact viewports runs at 800px wide.
- [workspace-grid-canvas.ts](../src/app/features/workbench/components/workspace-grid/workspace-grid-canvas/workspace-grid-canvas.ts) also recalculates Gridster when a hidden grid becomes active so layout, drag, resize, and hit testing remain aligned.
- Closing an app tab destroys its workspace page, unsubscribes its widgets, and resets widget local state.
- Hidden workbench pages do not show transient snackbar feedback.
- See [app-channels.md](./app-channels.md) and [ADR 0006](../../../docs/adr/0006-showcase-shell-workbench-and-mobile.md).

## Grid and dialog behavior

- Placing a new widget from the widget menu uses the host pointer drag session and its drop preview; dragging an existing placement still starts only from the `.widget-drag-handle` drag handle inside the widget frame header because `draggable.ignoreContent` is enabled, keeping widget controls and inputs interactive.
- A placement with `hideHeader` has no drag handle, so it cannot be dragged from the header; resize handles and the widget editor remain available through the host.
- The `workspace-widget-slot` loading placeholder uses the same transparent change for placements configured with `transparentBackground`, so the placeholder matches the frame that appears after the remote loads.
- Resize handles are enabled on the east, south, and southeast edges for expanded widgets; gridster resize callbacks write the updated layout into `WorkbenchStore`.
- Collapsed Gridster items use one row through per-item row bounds and disable drag and resize, while the persisted expanded layout stays unchanged and expanding restores it.
- Drag, resize, edit, remove, and add interactions require `manageWidgets` (the `workspace-admin` role in the mock backend); other roles see the grid read-only, while collapsing remains available to every role.
- Grid layout uses free placement with `CompactType.None` and `pushItems: true`, so widgets can be placed in lower rows with intentional vertical gaps while overlaps are still prevented and neighbors still move during drag and resize.
- Each workspace selects its grid layout through `layoutMode`: `fit` uses `GridType.Fit` with a minimum row count derived from the measured grid height and the target row pitch, while `scroll` uses `GridType.VerticalFixed` with the 72 pixel fixed row height and vertical scrolling inside the workspace grid area.
- The shell, workspace page, sidebar, and widget frames stay fixed to the viewport in fit mode; scroll mode lets grid content extend below the viewport without moving the shell.
- Switching layout mode recomputes Gridster options from the active workspace configuration without rewriting stored widget positions or sizes; the mode is stored per workspace in the shared catalog and survives reloads.
- Widget rows can grow up to the grid's `64` row bound rather than a fixed 12-row widget cap, so widgets can be resized to fill the full workspace height regardless of viewport height.
- In fit mode, grid rows fit the viewport-height workspace instead of scrolling, so dragging a widget to the available bottom fills the workspace without an overflow scrollbar at short and tall viewport heights; persisted layouts store only row counts rather than pixel heights.
- In scroll mode, fixed rows provide comparable widget heights across viewports, and dragging into lower rows grows the scrollable grid content.
- The shell stays exactly viewport height at every breakpoint, workspace pages and grids stay constrained with `min-height: 0`, and the sidebar scrolls internally on short screens instead of expanding the workspace.
- `WidgetEditorDialog` provides widget type options from `WidgetCatalog`, metadata fields, column and row inputs, and a Frame section with Hide header and Transparent background toggles plus Reset to widget default for add and edit modes; it initializes the toggles from the effective configuration and saves only values that differ from the widget-type metadata default.
  Edit mode keeps and shows the UUID read-only, and the current workspace page opens the dialog for edits while widget menu additions bypass the dialog.
- Each expanded widget frame toolbar shows its tags and current grid size, plus Edit and Remove actions for workspace admins; the collapsed frame hides the toolbar and shows only the heading and collapse toggle.
- A headerless frame removes the entire header including the drag handle, actions, size readout, and collapse toggle, and a transparent frame removes the surface, border, shadow, and header and footer dividers.
- The widget frame header houses the toolbar, widget heading, and widget-level header content, fills the Gridster item, and stretches widget content to the available frame space.
  Widgets available in the floating menu include Core Grid, which uses AG Grid directly through `@widget-kit/grid` and demonstrates editable client-side and server-paged grids.
- Editing keeps the widget UUID, updates metadata, and repositions the widget only when the requested size does not fit its current cell.
- A workspace with no widgets renders an empty-state prompt while keeping the grid available; it shows a loading state while widget metadata resolves.
