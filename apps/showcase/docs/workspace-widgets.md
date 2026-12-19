# Workspace Widgets

Showcase renders every workspace's widgets on an angular-gridster2 grid with drag and resize support.
[workspace-page.ts](../src/app/features/workbench/workspace-page.ts) renders the active workspace tab with the workspace sidebar, grid, widget menu, and editor dialogs.
[workspace-sidebar.ts](../src/app/features/workbench/components/workspace-sidebar/workspace-sidebar.ts) owns the adjustable, collapsible workspace sidebar and its action section.
[workspace-grid.ts](../src/app/features/workbench/components/workspace-grid/workspace-grid.ts) owns the gridster canvas, layout callbacks, remote widget rendering, and mapping frame toolbar actions to widget management outputs.
[remote-widget.ts](../src/app/features/workbench/components/remote-widget/remote-widget.ts) passes the widget frame chrome inputs, including `tags`, `cols`, `rows`, and `manageable`, to each remote widget, and every widget renders the shared `app-widget-frame` from [@widget-frame/widget-frame](../../../libs/widget-frame/docs/widget-frame.md).
[widget-menu.ts](../src/app/features/workbench/components/widget-menu/widget-menu.ts) owns the floating, movable widget menu opened from the workspace sidebar.
[widget-editor-dialog.ts](../src/app/features/workbench/components/widget-editor-dialog/widget-editor-dialog.ts) owns the add and edit dialog for widget metadata and size.
[workspace-editor-dialog.ts](../src/app/features/workbench/components/workspace-editor-dialog/workspace-editor-dialog.ts) owns the edit dialog for workspace metadata.

## Widget metadata and layout

- Widget-level metadata is defined by `WidgetMetadata` in [widget-metadata.ts](../../../libs/shared-state/src/lib/widget-metadata.ts) with `type`, `name`, `description`, `category`, `tags`, `icon`, `iconTone`, `defaultCols`, and `defaultRows`.
- Every widget remote defines its metadata in `src/app/constants/<widget-name>.metadata.ts` and exposes it as a default export through `./Metadata` in its `module-federation.config.ts`.
- [widget-catalog.ts](../src/app/core/federation/widget-catalog.ts) reads the manifest containers at runtime, loads each `./Metadata` expose with `loadRemote`, validates it with `isWidgetMetadata`, and exposes the discovered entries through a `resource()`.
- Adding a new widget remote does not require editing a static kind list, remote mapping, or workspace tab metadata in showcase.
- Workspace widget instances carry `WidgetInstanceMetadata` in [workbench.model.ts](../src/app/features/workbench/models/workbench.model.ts) with `uuid`, `name`, `description`, and `tags`.
- Added and seeded widget instances start from their widget metadata, then editable instance metadata stays independent per workspace widget.
- `metadata.name` and `metadata.description` map to the `title` and `subtitle` widget frame chrome inputs passed to remote widgets.
- `metadata.tags`, `layout.cols`, `layout.rows`, and the role-and-lock-derived `manageable` flag map to the widget frame toolbar inputs.
- `metadata.uuid` is the widget instance identity passed as `widgetId` to remote widgets and used as the shared state key.
- `WidgetLayout` stores the gridster `x`, `y`, `cols`, and `rows` for the widget instance.
- Seeded entries in [workspace-tabs.constants.ts](../src/app/features/workbench/constants/workspace-tabs.constants.ts) contain only the instance `uuid`, widget `type`, optional badge, and optional mock `preset`; their metadata, icon, and default size come from the widget remote metadata.
- [widget-grid.constants.ts](../src/app/features/workbench/constants/widget-grid.constants.ts) defines the 12-column grid bounds, fixed row height, margin, and size limits shared by the grid and dialog.

## Workspace sidebar

- [workspace-sidebar.ts](../src/app/features/workbench/components/workspace-sidebar/workspace-sidebar.ts) renders the `Actions` section at the top when the signed-in role has workspace capabilities, then the app channel selector, then the expanded workspace list with each workspace icon, label, description, and badge.
- [channel-selector.ts](../src/app/features/workbench/components/channel-selector/channel-selector.ts) shows the active app's private or shared colour channel and lets `workspace-admin` users switch it; other roles see the current channel read-only.
- The channel applies to the whole app rather than one workspace; see [app-channels.md](./app-channels.md).
- The sidebar width is adjustable from `200` to `420` pixels with a default of `264` pixels through [workspace-sidebar.constants.ts](../src/app/features/workbench/constants/workspace-sidebar.constants.ts).
- The resize separator supports pointer dragging and keyboard arrow, Home, and End keys, with `aria-orientation`, value bounds, and a pixel value text.
- Collapsing the sidebar turns it into an icon rail that shows the active workspace icon in the header and each workspace icon in the list, while keeping icon-only action buttons and accessible labels.
- [workspace-sidebar.store.ts](../src/app/features/workbench/state/workspace-sidebar/workspace-sidebar.store.ts) is the route-scoped store for sidebar collapsed and width state, so the layout survives workspace tab switches while the shell stays mounted.
- Workspace metadata is defined by `WorkspaceMetadata` in [workbench.model.ts](../src/app/features/workbench/models/workbench.model.ts) with `label`, `icon`, `description`, optional `badge`, and optional `badgeVariant`.
- [workspace-editor-dialog.ts](../src/app/features/workbench/components/workspace-editor-dialog/workspace-editor-dialog.ts) edits workspace metadata and validates the required name and icon fields.
- [workspace-metadata.store.ts](../src/app/features/workbench/state/workspace-metadata/workspace-metadata.store.ts) loads per-user workspace metadata overrides through `resource()`, merges them over seeded and app-tab workspaces in [workspace-page.ts](../src/app/features/workbench/workspace-page.ts), and saves changes through [workspace-metadata.persistence.ts](../src/app/features/workbench/state/workspace-metadata/workspace-metadata.persistence.ts) to `/api/me/workspace-metadata`.
- Removing a workspace badge in the editor clears both badge and badge variant from the merged workspace instead of keeping the seeded badge.

## Role-gated workspace management

- The backend assigns each persona a role and computes `capabilities` in the session response.
- Only the `workspace-admin` role grants `manageWidgets` and `editWorkspaceMetadata`; `workspace-member` and `workspace-viewer` receive both capabilities as `false`.
- [access.service.ts](../src/app/core/state/access.service.ts) exposes readonly `role`, `canManageWidgets`, and `canEditWorkspaceMetadata` computed signals derived from the session, so components do not check group or role names.
- The sidebar renders the `Actions` section with `Widgets` and `Edit workspace` only when the signed-in role has at least one of `manageWidgets` or `editWorkspaceMetadata`; roles without those capabilities do not see the section.
- The widget frame toolbar hides drag handles, edit, and remove actions for roles without `manageWidgets` and for locked widgets, because `WorkspaceGrid` passes `manageable` only when management is allowed and the widget is not locked.
- The workspace grid is read-only for roles without `manageWidgets`, so widget layout and widget content stay under the same role.
- The local backend rejects `PUT /api/me/workspace-widgets` without `manageWidgets` and `PUT /api/me/workspace-metadata` without `editWorkspaceMetadata` with HTTP `403`.

## Floating widget menu

- The widget menu opens from the workspace sidebar action button and closes from the sidebar button, the menu close button, or workspace navigation.
- The widget menu floats over the active workspace and is positioned inside the main workspace area.
- Users can drag it by its header handle with pointer events or move it with arrow keys when the handle has focus.
- The panel position is clamped to the workspace bounds and re-clamped when the workspace or panel resizes.
- The menu indexes discovered widgets by `name`, `description`, `type`, `category`, and `tags`.
- Search matches across all metadata fields, category chips filter by widget category, and the tag selector narrows by metadata tags.
- Widgets are grouped by `category` and show their icon, type, description, tags, and how many instances are placed in the active workspace.
- Selecting a widget adds a new instance to the active workspace using the widget's metadata defaults and default grid size.
- The menu shows loading, unavailable remote, empty, and filtered-empty states with retry or clear actions.

## State and lifetime

[workbench.store.ts](../src/app/features/workbench/state/workbench/workbench.store.ts) is a feature-scoped `WorkbenchStore` provided on the shell route in [app.routes.ts](../src/app/app.routes.ts).
[workspace-page.html](../src/app/features/workbench/workspace-page.html) renders a `WorkspaceGrid` for every workspace in the tab and hides inactive grids with `hidden` and `inert`.
Switching workspaces toggles visibility instead of destroying widgets, so widgets in hidden workspaces stay mounted and subscribed to the app channel.
`WorkspacePage` combines the tab's `visible` input with the selected workspace ID to drive `WorkspaceGrid`'s `active` input, and `WorkspaceGrid` recalculates Gridster when it becomes active.
It loads persisted widget instances through [workbench.persistence.ts](../src/app/features/workbench/state/workbench/workbench.persistence.ts) with `rxResource()`, overlays local edits in a signal keyed by `workspaceId`, and exposes readonly state plus intent methods for adding, removing, updating metadata, and updating layout.
[widget-layout.ts](../src/app/features/workbench/state/workbench/widget-layout.ts) contains pure helpers that clamp sizes, find the first free grid position, and generate widget UUIDs, while the store debounces and serializes backend saves with RxJS operators.

Widget instances are added from the widget menu or editor, and opening an app tab ensures its workspace widget through `ensureWidgetFromDefinition()`.
Adding a widget from the menu or dialog appends a new instance with a generated UUID.
Removing a widget deletes it from the store and clears its entry in `SharedStateService`.
Every widget edit saves the full workspace widget map to `/api/me/workspace-widgets` through a serialized, debounced write queue, so edits survive tab switches and reloads for the signed-in user.
The store exposes `loading`, `loadError`, and `saveError` signals for debugging and retry decisions.
Workspace metadata edits save the full workspace metadata map to `/api/me/workspace-metadata` through a serialized write queue and survive reloads for the signed-in user.

## Keep-alive and grid behavior

- Open app tabs stay mounted in the shell while hidden, and all workspace grids inside a tab stay mounted while hidden.
- Closing an app tab destroys its workspace page, unsubscribes its widgets, and resets widget local state.
- Switching tabs or workspaces preserves widget local state and subscriptions.
- Hidden workspaces use `hidden` and `inert`, and Gridster recalculates when a hidden grid is revealed so drag, resize, and hit testing remain aligned.
- See [app-channels.md](./app-channels.md) and [ADR 0025](../../../docs/adr/0025-keep-open-workbenches-mounted.md).

## Grid and dialog behavior

- Widget drag starts only from the `.widget-drag-handle` button inside the widget frame header because `draggable.ignoreContent` is enabled, keeping widget controls and inputs interactive.
- Resize handles are enabled on the east, south, and southeast edges; gridster resize callbacks write the updated layout into `WorkbenchStore`.
- Drag, resize, edit, remove, and add interactions are available only to the `workspace-admin` role; other roles see the grid read-only.
- The grid uses fixed row height and vertical scrolling inside the workspace area, packs items upward, and pushes neighbors during drag and resize.
- The Add widget dialog opens with widget type options from `WidgetCatalog`, metadata fields, and column and row inputs; the UUID is generated and shown read-only.
- Each widget frame toolbar shows its tags and current grid size, plus Edit and Remove actions for workspace admins.
- The widget frame header houses the toolbar, widget heading, and widget-level header content, fills the Gridster item, and stretches widget content to the available frame space.
- Editing keeps the widget UUID, updates metadata, and repositions the widget only when the requested size does not fit its current cell.
- A workspace with no widgets renders an empty-state prompt while keeping the grid available; it shows a loading state while widget metadata resolves.
