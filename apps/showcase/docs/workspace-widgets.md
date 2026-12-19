# Workspace Widgets

Showcase renders every workspace's widgets on an angular-gridster2 grid with drag and resize support.
[workspace-page.ts](../src/app/features/workbench/workspace-page.ts) renders the active workspace tab with the workspace sidebar, header, grid, widget menu, and editor dialog.
[workspace-grid.ts](../src/app/features/workbench/components/workspace-grid/workspace-grid.ts) owns the gridster canvas, widget toolbar, layout callbacks, and remote widget rendering.
[widget-menu.ts](../src/app/features/workbench/components/widget-menu/widget-menu.ts) owns the floating, movable widget menu on the workspace.
[widget-editor-dialog.ts](../src/app/features/workbench/components/widget-editor-dialog/widget-editor-dialog.ts) owns the add and edit dialog for widget metadata and size.

## Widget metadata and layout

- Widget-level metadata is defined by `WidgetMetadata` in [widget-metadata.ts](../../../libs/shared-state/src/lib/widget-metadata.ts) with `type`, `name`, `description`, `category`, `tags`, `icon`, `iconTone`, `defaultCols`, and `defaultRows`.
- Every widget remote defines its metadata in `src/app/constants/<widget-name>.metadata.ts` and exposes it as a default export through `./Metadata` in its `module-federation.config.ts`.
- [widget-catalog.ts](../src/app/core/federation/widget-catalog.ts) reads the manifest containers at runtime, loads each `./Metadata` expose with `loadRemote`, validates it with `isWidgetMetadata`, and exposes the discovered entries through a `resource()`.
- Adding a new widget remote does not require editing a static kind list, remote mapping, or workspace tab metadata in showcase.
- Workspace widget instances carry `WidgetInstanceMetadata` in [workbench.model.ts](../src/app/features/workbench/models/workbench.model.ts) with `uuid`, `name`, `description`, and `tags`.
- Added and seeded widget instances start from their widget metadata, then editable instance metadata stays independent per workspace widget.
- `metadata.name` and `metadata.description` map to the `title` and `subtitle` chrome inputs passed to remote widgets.
- `metadata.uuid` is the widget instance identity passed as `widgetId` to remote widgets and used as the shared state key.
- `WidgetLayout` stores the gridster `x`, `y`, `cols`, and `rows` for the widget instance.
- Seeded entries in [workspace-tabs.constants.ts](../src/app/features/workbench/constants/workspace-tabs.constants.ts) contain only the instance `uuid`, widget `type`, optional badge, and optional mock `preset`; their metadata, icon, and default size come from the widget remote metadata.
- [widget-grid.constants.ts](../src/app/features/workbench/constants/widget-grid.constants.ts) defines the 12-column grid bounds, fixed row height, margin, and size limits shared by the grid and dialog.

## Floating widget menu

- The widget menu floats over the active workspace and is positioned inside the main workspace area.
- Users can drag it by its header handle with pointer events or move it with arrow keys when the handle has focus.
- The panel position is clamped to the workspace bounds and re-clamped when the workspace or panel resizes.
- The menu indexes discovered widgets by `name`, `description`, `type`, `category`, and `tags`.
- Search matches across all metadata fields, category chips filter by widget category, and the tag selector narrows by metadata tags.
- Widgets are grouped by `category` and show their icon, type, description, tags, and how many instances are placed in the active workspace.
- Selecting a widget adds a new instance to the active workspace using the widget's metadata defaults and default grid size.
- The menu shows loading, unavailable remote, empty, and filtered-empty states with retry or clear actions.

## State and lifetime

[workbench.store.ts](../src/app/features/workbench/state/workbench.store.ts) is a feature-scoped `WorkbenchStore` provided on the workbench route in [app.routes.ts](../src/app/app.routes.ts).
It derives seed widget instances from `WORKSPACE_TABS` and the discovered `WidgetCatalog` entries, loads persisted widget edits through [workbench.persistence.ts](../src/app/features/workbench/state/workbench.persistence.ts) with `resource()`, merges them over the seeds in a signal keyed by `workspaceId`, and exposes readonly state plus intent methods for adding, removing, updating metadata, and updating layout.
[widget-layout.ts](../src/app/features/workbench/state/widget-layout.ts) contains pure helpers that clamp sizes, pack initial layouts, find the first free grid position for adds and resizes, and generate widget UUIDs.

Initial widget state comes from `WORKSPACE_TABS` combined with widget metadata from `WidgetCatalog`, and mock state is seeded into `SharedStateService` keyed by `workspaceId` and the seed `uuid`.
Adding a widget from the menu or dialog appends a new instance with a generated UUID and no mock preset, so the remote falls back to its own default state.
Removing a widget deletes it from the store and clears its entry in `SharedStateService`.
Every widget edit saves the full workspace widget map to `/api/me/workspace-widgets` through a serialized, debounced write queue, so edits survive tab switches and reloads for the signed-in user.
The store exposes `loading`, `loadError`, and `saveError` signals for debugging and retry decisions.

## Grid and dialog behavior

- Widget drag starts only from the `.widget-drag-handle` button because `draggable.ignoreContent` is enabled, keeping widget controls and inputs interactive.
- Resize handles are enabled on the east, south, and southeast edges; gridster resize callbacks write the updated layout into `WorkbenchStore`.
- The grid uses fixed row height and vertical scrolling inside the workspace area, packs items upward, and pushes neighbors during drag and resize.
- The Add widget button opens the dialog with widget type options from `WidgetCatalog`, metadata fields, and column and row inputs; the UUID is generated and shown read-only.
- Each widget toolbar shows its tags and current grid size, plus Edit and Remove actions.
- Editing keeps the widget UUID, updates metadata, and repositions the widget only when the requested size does not fit its current cell.
- A workspace with no widgets renders an empty-state prompt while keeping the grid available; it shows a loading state while widget metadata resolves.
