# Workspace Widgets

Showcase renders every workspace's widgets on an angular-gridster2 grid with drag and resize support.
[workspace-grid.ts](../src/app/features/workbench/components/workspace-grid/workspace-grid.ts) owns the gridster canvas, widget toolbar, layout callbacks, and remote widget rendering.
[widget-editor-dialog.ts](../src/app/features/workbench/components/widget-editor-dialog/widget-editor-dialog.ts) owns the add and edit dialog for widget metadata and size.

## Widget metadata and layout

- Every workspace widget carries a `metadata` object defined by `WidgetMetadata` in [workbench.model.ts](../src/app/features/workbench/models/workbench.model.ts) with `uuid`, `name`, `description`, and `tags`.
- `metadata.name` and `metadata.description` map to the `title` and `subtitle` chrome inputs passed to remote widgets.
- `metadata.uuid` is the widget instance identity passed as `widgetId` to remote widgets and used as the shared state key.
- `WidgetLayout` stores the gridster `x`, `y`, `cols`, and `rows` for the widget instance.
- Seeded widgets in [workspace-tabs.constants.ts](../src/app/features/workbench/constants/workspace-tabs.constants.ts) define metadata, kind, chrome, and optional mock preset; the feature store adds initial placement.
- [widget-catalog.constants.ts](../src/app/features/workbench/constants/widget-catalog.constants.ts) maps each `WidgetKind` to its label, icon, default metadata, and default size for newly added widgets.
- [widget-grid.constants.ts](../src/app/features/workbench/constants/widget-grid.constants.ts) defines the 12-column grid bounds, fixed row height, margin, and size limits shared by the grid and dialog.

## State and lifetime

[workbench.store.ts](../src/app/features/workbench/state/workbench.store.ts) is a feature-scoped `WorkbenchStore` provided on the workbench route in [app.routes.ts](../src/app/app.routes.ts).
It stores widgets in a signal keyed by `workspaceId` and exposes readonly state plus intent methods for adding, removing, updating metadata, and updating layout.
[widget-layout.ts](../src/app/features/workbench/state/widget-layout.ts) contains pure helpers that clamp sizes, pack initial layouts, find the first free grid position for adds and resizes, and generate widget UUIDs.

Initial widget state comes from `WORKSPACE_TABS` and mock state is seeded into `SharedStateService` keyed by `workspaceId` and `metadata.uuid`.
Adding a widget appends a new instance with a generated UUID and no mock preset, so the remote falls back to its own default state.
Removing a widget deletes it from the store and clears its entry in `SharedStateService`.
Workspace widget state lives for the route session, so edits survive tab and workspace switches and reset when the page reloads.

## Grid and dialog behavior

- Widget drag starts only from the `.widget-drag-handle` button because `draggable.ignoreContent` is enabled, keeping widget controls and inputs interactive.
- Resize handles are enabled on the east, south, and southeast edges; gridster resize callbacks write the updated layout into `WorkbenchStore`.
- The grid uses fixed row height and vertical scrolling inside the workspace area, packs items upward, and pushes neighbors during drag and resize.
- The Add widget button opens the dialog with widget kind selection, metadata fields, and column and row inputs; the UUID is generated and shown read-only.
- Each widget toolbar shows its tags and current grid size, plus Edit and Remove actions.
- Editing keeps the widget UUID, updates metadata, and repositions the widget only when the requested size does not fit its current cell.
- A workspace with no widgets renders an empty-state prompt while keeping the grid available.
