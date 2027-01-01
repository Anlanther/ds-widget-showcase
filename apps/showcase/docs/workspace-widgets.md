# Workspace Widgets

Showcase renders every workspace's widgets on an angular-gridster2 grid with drag and resize support.
The compact workbench below `lg` lives in [workspace-compact-mobile.md](./workspace-compact-mobile.md), widget collapse and maximize in [widget-view-state.md](./widget-view-state.md), the sidebar and workspace management in [workspace-sidebar.md](./workspace-sidebar.md), widget dialogs in [widget-dialogs.md](./widget-dialogs.md), widget discovery and remote loading in [module-federation.md](./module-federation.md), and state lifetime and persistence in [state-persistence.md](./state-persistence.md).

[workspace-page.ts](../src/app/features/workbench/workspace-page.ts) renders the active workspace tab and composes the workspace navigation, grids, widget menu, drag ghost and editor dialogs.
Its workbench components are:

- [workspace-grid.ts](../src/app/features/workbench/components/workspace-grid/workspace-grid.ts) - access filtering, widget view composition, layout persistence callbacks, and switching between the compact stack and desktop canvas.
- [workspace-grid-canvas.ts](../src/app/features/workbench/components/workspace-grid/workspace-grid-canvas/workspace-grid-canvas.ts) - Gridster canvas orchestration, host size observation, layout change events and transient widget maximize state; [gridster-options.ts](../src/app/features/workbench/components/workspace-grid/workspace-grid-canvas/gridster-options.ts) and [gridster-entries.ts](../src/app/features/workbench/components/workspace-grid/workspace-grid-canvas/gridster-entries.ts) build options and item entries, [gridster-layout.ts](../src/app/features/workbench/components/workspace-grid/workspace-grid-canvas/gridster-layout.ts) computes fit rows, row pitch and collapsed rows, [gridster-drop.ts](../src/app/features/workbench/components/workspace-grid/workspace-grid-canvas/gridster-drop.ts) resolves drop previews, and [maximized-bounds.ts](../src/app/features/workbench/components/workspace-grid/workspace-grid-canvas/maximized-bounds.ts) applies and clears maximized bounds.
- [workspace-widget-slot.ts](../src/app/features/workbench/components/workspace-grid/workspace-widget-slot/workspace-widget-slot.ts) - shared loading state or `RemoteWidget` for both the stack and the canvas.
- [remote-widget.ts](../src/app/features/workbench/components/remote-widget/remote-widget.ts) - loaded remote content wrapped in the host-owned `app-widget-frame`, with placement chrome, metadata badge, loading/error states, frame actions and optional dialog forwarding.
- [widget-menu.ts](../src/app/features/workbench/components/widget-menu/widget-menu.ts) - floating, movable widget menu with widget metadata, access filtering, placed counts, retry, click additions and drag placement sources, backed by panel and item drag controllers plus pure filter and position helpers.
- [widget-editor-dialog.ts](../src/app/features/workbench/components/widget-editor-dialog/widget-editor-dialog.ts) - add and edit dialog for widget metadata, size and frame presentation.
- [workspace-editor-dialog.ts](../src/app/features/workbench/components/workspace-editor-dialog/workspace-editor-dialog.ts) and [workspace-delete-dialog.ts](../src/app/features/workbench/components/workspace-delete-dialog/workspace-delete-dialog.ts) - workspace catalog metadata editing and deletion confirmation.

## Widget metadata and layout

- Widget-level metadata is defined by `WidgetMetadata` in [widget-metadata.ts](../../../libs/shared-state/src/lib/widget-metadata.ts) with `type`, `name`, `description`, `category`, `tags`, `icon`, `iconTone`, `defaultCols`, `defaultRows`, optional `publishes` and `subscribes` versioned interop wire values, optional `hostContractRange`, `requiredSingletons` and `stateSchemaVersion` release compatibility fields, optional `features` admin-controlled feature declarations, and an optional `frame` default with boolean `hideHeader` and `transparentBackground` values.
- Every widget remote defines its metadata in `src/app/constants/<widget-name>.metadata.ts` and exposes it as a default export through `./Metadata`.
- Widget metadata `frame` defaults are copied into release descriptors and deployed catalogue entries; the host resolves effective frame configuration as placement override, then widget metadata default, then the global default of both values `false`.
- Capability grouping is not part of compiled `WidgetMetadata`; the catalog supplies `domainId`, `widgetGroupId` and `widgetGroupName` from host discovery, as described in [module-federation.md](./module-federation.md).
- Adding a new widget remote does not require editing a static kind list, remote mapping or workspace tab metadata in showcase.
- Workspace widget instances carry `WidgetInstanceMetadata` in [workbench.model.ts](../src/app/features/workbench/models/workbench.model.ts) with `uuid`, `name`, `description` and `tags`, plus an optional placement `frame` override that is persisted with the workspace widget and omitted when it matches the widget-type default.
- Added and seeded widget instances start from their widget metadata, then editable instance metadata stays independent per workspace widget.
- `metadata.name` and `metadata.description` map to the host-owned frame title and subtitle; `metadata.tags`, `metadata.badge`, `layout.cols`, `layout.rows` and the role-and-lock-derived `manageable` flag map to frame chrome, and widgets never receive frame chrome fields.
- `metadata.uuid` is the widget instance identity passed as `host().widgetId` and used as the shared and persisted widget state key.
- `WidgetLayout` stores the gridster `x`, `y`, `cols` and `rows` for the widget instance.
- App tabs open from catalog app cards, and their widgets are ensured from catalog workspace `widgetTypes` definitions after persisted workspace widgets and widget catalog metadata are ready; metadata, icon and default size come from the widget remote metadata.
- [widget-grid.constants.ts](../src/app/features/workbench/constants/widget-grid.constants.ts) defines the 12-column grid bounds, target row height, margin, computed minimum rows for the available grid height, and size limits shared by the grid and dialog.

## Widget menu drag placement

- [widget-placement-drag.store.ts](../src/app/features/workbench/state/widget-placement-drag/widget-placement-drag.store.ts) is provided by `WorkspacePage` and owns the transient active drag source, pointer position, registered drop targets and resolved preview for one workspace tab; it is never persisted.
- Mouse, touch and pen users drag a visible menu item directly after a small movement threshold, while a click or tap still adds the widget to the workspace.
- `WidgetPlacementDragStore` delegates pointer coordinates to the active workspace grid target; `WorkspaceGridCanvas` delegates desktop cell resolution to its `resolveGridDrop()` helper, which uses Gridster's column and row geometry including the current scroll offset in scrolling layouts, while `WorkspaceGridStack` acts as a whole-stack drop target in compact mode.
- The preview uses the same placement calculation as the commit: the widget's default size is clamped to the 12-column grid, edge drops clamp to the largest valid top-left position, and drops over occupied space resolve to the nearest available legal cell through `findNearestAvailableLayout()`.
- `WorkbenchStore.addWidgetFromDefinition()` accepts an optional preferred position for dropped widgets and persists through the existing save queue; dropped instances receive normal UUIDs, metadata and placed counts.
- Releasing outside the workspace, pressing Escape, or a pointer cancel clears the drag session without adding a widget; dragging requires `manageWidgets`, locked entries cannot be dragged, and hidden entries remain absent from the menu.

## Grid layout, sizing, and frame presentation

- Each workspace selects its grid layout through `layoutMode`: `fit` uses `GridType.Fit` with the row count driven by the highest widget edge so rows stretch to fill the measured workspace height when the viewport grows, while `scroll` uses `GridType.VerticalFixed` with the 72 pixel fixed row height, a height-derived minimum row count, and vertical scrolling inside the workspace grid area.
- The mode is stored per workspace in the shared catalog, survives reloads, and switching it recomputes Gridster options from the active workspace configuration without rewriting stored widget positions or sizes.
- Grid layout uses free placement with `CompactType.None` and `pushItems: true`, so widgets can sit in lower rows with intentional vertical gaps while overlaps are prevented and neighbors move during drag and resize.
- Widget rows grow up to the grid's `64` row bound rather than a fixed 12-row widget cap, so widgets can be resized to fill the full workspace height regardless of viewport height; persisted layouts store row counts rather than pixel heights, and viewport height changes scale the grid row pitch without rewriting saved layouts.
- In fit mode, grid rows fit the viewport-height workspace instead of scrolling, so widgets stretch to fill the workspace as the viewport grows and dragging a widget to the available bottom fills the workspace without an overflow scrollbar at short and tall viewport heights; trailing empty rows below the lowest widget collapse, while saved gaps between widgets remain.
- The shell host stays at `100dvh` with `overflow: hidden` at every breakpoint, workspace pages and grid wrappers stay constrained with `min-height: 0`, the grid keeps no fixed minimum height (the former `480px` minimum is removed) so fit and scroll modes size to the viewport, and the sidebar scrolls internally on short screens instead of expanding the workspace.
- Placing a new widget from the widget menu uses the host pointer drag session and its drop preview; dragging an existing placement starts only from the `.widget-drag-handle` drag handle inside the frame header because `draggable.ignoreContent` is enabled, keeping widget controls and inputs interactive. A placement with `hideHeader` has no drag handle, so it cannot be dragged from the header, while resize handles and the widget editor remain available through the host.
- Resize handles are enabled on the east, south and southeast edges for expanded widgets; gridster resize callbacks write the updated layout into `WorkbenchStore`.
- Drag, resize, edit, remove and add interactions require `manageWidgets`; the mock backend grants it through the `workspace-admin` role, while roles without it such as `tester` see the grid controls disabled. Collapsing and maximizing remain available to every role.
- Per-user placement persistence at `/api/me/workspace-widgets` requires an authenticated session so non-admin users can keep their workspace layout.
- Each placement receives admin-controlled widget feature access in `WidgetHostInputs.features` computed from session access decisions.
- `WidgetEditorDialog` provides widget type options from `WidgetCatalog`, metadata fields, column and row inputs, and a Frame section with Hide header and Transparent background toggles plus Reset to widget default; it initializes the toggles from the effective configuration and saves only values that differ from the widget-type metadata default.
- Edit mode keeps and shows the UUID read-only, and editing repositions the widget only when the requested size does not fit its current cell; the current workspace page opens the dialog for edits while widget menu additions bypass the dialog.
- Each expanded widget frame toolbar shows its tags and current grid size, plus Edit and Remove actions for workspace admins; the collapsed frame hides the toolbar and shows only the heading and collapse toggle.
- A headerless frame removes the entire header including the drag handle, actions, size readout and collapse toggle, and a transparent frame removes the surface, border, shadow and header and footer dividers; the `workspace-widget-slot` loading placeholder uses the same transparent change so it matches the frame that appears after the remote loads.
- The widget frame header houses the toolbar, widget heading and widget-level header content, fills the Gridster item, and stretches widget content to the available frame space.
- A workspace with no widgets renders an empty-state prompt while keeping the grid available, and shows a loading state while widget metadata resolves.

## Widget dialogs

- Widgets open another widget in a host-owned resizable dialog through `HostCommandType.WidgetDialogOpen`, targeting the widget by its stable `widgetType`; the host resolves it through `WidgetCatalog` and renders it with `RemoteWidget`.
- Dialog instances use transient `dialog:<uuid>` identities, remember resized dimensions for the shell session by app and widget type, and prune their transient widget state when the dialog closes.
- Dialogs stack, close on the active app tab or workspace change, remain bottom sheets below `sm`, and never reuse workspace placement IDs; see [widget-dialogs.md](./widget-dialogs.md).

## Keep-alive and visibility

- [shell.html](../src/app/shell/shell.html) renders every open workspace tab's `WorkspacePage` at once and hides inactive tabs with `hidden` and `inert`, including while the Apps page (Directory or My apps view), Access page, or Lifecycle page is active.
- [workspace-page.html](../src/app/features/workbench/workspace-page.html) renders a `WorkspaceGrid` for every workspace and hides inactive grids with `hidden` and `inert`.
- `WorkspacePage` receives a `visible` input from the shell and combines it with the selected workspace ID to drive `WorkspaceGrid`'s `active` input.
- Switching tabs or workspaces toggles visibility instead of destroying widgets, so widgets stay mounted, keep local state, and stay subscribed to the workspace or app-wide channel.
- Closing an app tab destroys its workspace page, unsubscribes its widgets, and resets widget local state.
- [workspace-grid-canvas.ts](../src/app/features/workbench/components/workspace-grid/workspace-grid-canvas/workspace-grid-canvas.ts) observes its host size with `ResizeObserver`, coalesces recalculation with `requestAnimationFrame`, and calls `gridster.api.resize()` on sidebar collapse, sidebar drag-resize and viewport changes; it also recalculates Gridster when a hidden grid becomes active so layout, drag, resize and hit testing remain aligned.
- Layout and frame changes emit through `WorkspaceGrid` outputs; `WorkspacePage` persists them through `WorkbenchStore`, which owns the save queue.
- Hidden workbench pages do not show transient snackbar feedback.
- See [app-channels.md](./app-channels.md) and [ADR 0006](../../../docs/adr/0006-showcase-shell-workbench-and-mobile.md).
