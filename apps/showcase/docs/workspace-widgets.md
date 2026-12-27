# Workspace Widgets

Showcase renders every workspace's widgets on an angular-gridster2 grid with drag and resize support.
[workspace-page.ts](../src/app/features/workbench/workspace-page.ts) renders the active workspace tab and composes the workspace navigation, grids, widget menu, and editor dialogs.
[workspace-sidebar.ts](../src/app/features/workbench/components/workspace-sidebar/workspace-sidebar.ts) owns the adjustable, collapsible workspace sidebar, its action section, and the admin-only scrolling layout toggle.
[workspace-compact-bar.ts](../src/app/features/workbench/components/workspace-compact-bar/workspace-compact-bar.ts) renders the compact workspace header with the active workspace and drawer trigger.
[workspace-drawer.ts](../src/app/features/workbench/components/workspace-drawer/workspace-drawer.ts) wraps the workspace sidebar in the compact overlay drawer with its header and close control.
[workspace-grid.ts](../src/app/features/workbench/components/workspace-grid/workspace-grid.ts) owns access filtering, widget view composition, layout persistence callbacks, and switching between the compact stack and desktop canvas.
[workspace-grid-canvas.ts](../src/app/features/workbench/components/workspace-grid/workspace-grid-canvas/workspace-grid-canvas.ts) owns the Gridster canvas, its options, host size observation, and layout change events.
[workspace-grid-stack.ts](../src/app/features/workbench/components/workspace-grid/workspace-grid-stack/workspace-grid-stack.ts) owns the compact stacked widget feed, card height, and move up and move down controls.
[workspace-widget-slot.ts](../src/app/features/workbench/components/workspace-grid/workspace-widget-slot/workspace-widget-slot.ts) renders the shared loading state or `RemoteWidget` for both the stack and the canvas.
[remote-widget.ts](../src/app/features/workbench/components/remote-widget/remote-widget.ts) wraps the loaded remote content in the host-owned `app-widget-frame` from [@widget-frame/widget-frame](../../../libs/widget-frame/docs/widget-frame.md), including placement chrome, metadata badge, loading/error states, and frame actions.
It passes only the content contract as the single `host` input, including identity and `onAction`, and forwards optional `dialog` context only when present so host-owned widget dialogs can render a remote widget without changing workspace placements.
The host resolves `hideHeader` and `transparentBackground` from the placement override, then the widget metadata `frame` default, then `DEFAULT_WIDGET_FRAME_CONFIG`.
[widget-menu.ts](../src/app/features/workbench/components/widget-menu/widget-menu.ts) owns the floating, movable widget menu opened from the workspace sidebar, including widget metadata, access filtering, placed counts, retry, and widget additions.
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

## Widget collapse

- Every host-owned workspace frame shows a header collapse toggle and forwards the collapse action directly to the host; the toggle remains available to every role and on locked widgets because collapse is a personal view preference rather than a layout mutation.
- Collapse is keyed per user by stable widget type ID through `WidgetCollapseStore`, so collapsing one placement collapses every placement of that type across apps and workspaces, and newly placed widgets of that type start collapsed.
- `WorkspaceWidgetSlot` supplies `collapsible` and `collapsed` to the host frame, and the frame hides the toolbar, body, and content while keeping the body mounted so widget state, data, and subscriptions survive collapse and expand.
- When a placement hides its frame header, effective collapse is disabled in both `WorkspaceGrid` and `WidgetFrame`, so the placement stays expanded with visible content and no collapse toggle.
- `WorkspaceGrid` passes the collapsed flag through `WorkspaceWidgetSlot` and derives it in `WorkspaceWidgetView` from `WidgetCollapseStore.isCollapsed(widget.type)`, except that placements configured with `hideHeader` stay expanded.
- In the desktop Gridster canvas, collapsed widgets render at one row with per-item `minItemRows` and `maxItemRows` of `1`, while drag and resize are disabled and the expanded `WidgetLayout` stays untouched.
- Gridster layout change events for collapsed items are ignored so a programmatic one-row shrink never overwrites the saved expanded row count.
- Collapsing does not reflow other widgets; with `CompactType.None` the collapsed item simply occupies fewer rows until the user expands it or changes the layout.
- In the compact stack, collapsed cards use `WIDGET_STACK_COLLAPSED_HEIGHT` instead of `widgetStackHeightForRows()` while keeping full width and reorder controls.

## Workspace sidebar

- [workspace-sidebar.ts](../src/app/features/workbench/components/workspace-sidebar/workspace-sidebar.ts) renders the `Actions` section at the top when the signed-in role has `manageWidgets` or `manageWorkspaces`, then the app channel selector, then the expanded workspace list with each workspace icon, label, description, and badge.
- The `Actions` section contains `Widgets`, `Add workspace`, `Edit workspace`, and `Delete workspace`; widget actions are disabled without `manageWidgets`, workspace actions are disabled without `manageWorkspaces`, and `Delete workspace` is also disabled while the app has only one workspace.
- [channel-selector.ts](../src/app/features/workbench/components/channel-selector/channel-selector.ts) shows the active app's private or shared colour channel and lets `workspace-admin` users switch it; other roles see the current channel read-only.
- The channel selection applies to the whole app; private selections resolve per workspace while shared colours span workspaces and apps; see [app-channels.md](./app-channels.md) and [auth-and-access.md](./auth-and-access.md).
- The sidebar width is adjustable from `200` to `420` pixels with a default of `264` pixels through [workspace-sidebar.constants.ts](../src/app/features/workbench/constants/workspace-sidebar.constants.ts).
- The resize separator supports pointer dragging and keyboard arrow, Home, and End keys, with `aria-orientation`, value bounds, and a pixel value text.
- Collapsing the sidebar turns it into an icon rail that keeps icon-only action buttons, the channel icon, the collapse control, and each workspace icon in the list, with accessible labels.
- The Layout section renders a `Scrolling layout` toggle that reflects the active workspace's `layoutMode` and emits an intent to `WorkspacePage`; it is hidden in the compact drawer and disabled with an explanatory hint for roles without `manageWorkspaces`.
- Toggling the layout writes the complete workspace catalog input plus the new `layoutMode` through `AppCatalogStore.updateWorkspace()`, preserving the workspace label, icon, description, and badge.
- [workspace-sidebar.store.ts](../src/app/features/workbench/state/workspace-sidebar/workspace-sidebar.store.ts) is the route-scoped store for sidebar collapsed and width state, so the layout survives workspace tab switches while the shell stays mounted.
- [workspace-selection.store.ts](../src/app/features/workbench/state/workspace-selection/workspace-selection.store.ts) keeps selected workspace IDs keyed by shell tab ID, and `WorkspacePage` reads its active workspace from that store so host commands can target a specific workspace.
- While the host navigation lock is active, workspace sidebar switches are blocked with a warning snackbar and the sidebar selection stays on the active workspace.
- Catalog workspaces are defined by `CatalogWorkspace` in [catalog-app.model.ts](../src/app/features/apps/models/catalog-app.model.ts) with `key`, `label`, `icon`, `description`, `layoutMode`, optional `badge` and `badgeVariant`, `widgetTypes`, and timestamps; `WorkspaceConfig` in [workbench.model.ts](../src/app/features/workbench/models/workbench.model.ts) adds the tab workspace `id`, stable `key`, and widget seed list.
- `layoutMode` is `"fit"` or `"scroll"` and defaults to `"fit"` for new, seeded, and existing catalog workspaces without the field.
- [workspace-editor-dialog.ts](../src/app/features/workbench/components/workspace-editor-dialog/workspace-editor-dialog.ts) supports add and edit modes for workspace metadata and validates the required name and icon fields.
- [workspace-page.ts](../src/app/features/workbench/workspace-page.ts) sends workspace create, update, and delete intent methods to `AppCatalogStore`, which persists them through `/api/apps/:appId/workspaces` and applies validated server responses.
- The backend derives a unique immutable workspace `key` from the label when a workspace is created, and editing a workspace updates its label, icon, description, badge, and layout mode without changing its key or widget placements.
- Editing workspace metadata through `WorkspaceEditorDialog` preserves the existing `layoutMode`; new workspaces start in fit mode.
- Removing a workspace badge in the editor clears both badge and badge variant from the catalog workspace instead of leaving the previous badge behind.
- Deleting a workspace opens a confirmation dialog (`workspace-delete-dialog`), removes the workspace from the catalog, and prunes its widget placements and persisted widget state; the last workspace cannot be deleted and the backend rejects it with `409`.
- The workspace page shows a `workspace-catalog-error` banner when `AppCatalogStore.saveError()` is set.

## Role-gated workspace management

- The backend assigns each persona a role and computes `capabilities` in the session response.
- Only the `workspace-admin` role grants `manageWidgets`, `manageWorkspaces`, `manageApps`, and `switchAppChannel`; `workspace-member` and `workspace-viewer` receive all four capabilities as `false`.
- [access.service.ts](../src/app/core/state/access.service.ts) exposes readonly `role`, `canManageWidgets`, `canManageWorkspaces`, `canManageApps`, and `canSwitchAppChannel` computed signals derived from the session, so components do not check group or role names.
- The sidebar renders the `Actions` section with `Widgets`, `Add workspace`, `Edit workspace`, and `Delete workspace` only when the signed-in role has `manageWidgets` or `manageWorkspaces`; roles without those capabilities do not see the section.
- The workspace editor dialog, sidebar workspace actions, scrolling layout toggle, and workspace delete confirmation are gated by `canManageWorkspaces()`, and the add, edit, and layout toggle actions save through `AppCatalogStore`.
- The host-owned workspace frame hides drag handles, edit, and remove actions for roles without `manageWidgets` and for locked widgets, because the workspace grid passes `manageable` only when management is allowed and the widget is not locked.
- The workspace grid is read-only for roles without `manageWidgets`, so widget layout changes stay under the same role; `WorkspaceGrid` omits hidden widgets and the Gridster canvas disables drag and resize for locked widgets.
- The local backend rejects `PUT /api/me/workspace-widgets` without `manageWidgets`, workspace catalog writes under `/api/apps/:appId/workspaces` without `manageWorkspaces`, and app catalog writes under `/api/apps` without `manageApps` with HTTP `403`; see [auth-and-access.md](./auth-and-access.md) for the access model.

## Floating widget menu

- The widget menu opens from the workspace sidebar action button and closes from the sidebar button, the menu close button, or workspace navigation.
- The widget menu can be collapsed from its header while staying open, and it floats over the active workspace inside the main workspace area.
- Users can drag it by its header handle with pointer events or move it with arrow keys when the handle has focus.
- The panel position is clamped to the workspace bounds and re-clamped when the workspace or panel resizes.
- The menu indexes discovered widgets from `WidgetCatalog` by `name`, `description`, `type`, `category`, `tags`, and capability group name.
- Search matches across all metadata fields and the capability group name, category chips filter by widget category, and the tag selector narrows by metadata tags.
- Widgets are grouped by capability group when the catalog provides grouping, falling back to `category` when it does not, and show their icon, type, description, tags, locked state, and how many instances are placed in the active workspace.
- Hidden widgets are omitted from the menu, locked widgets are disabled with their reason, and selecting an available widget adds a new instance through `WorkbenchStore.addWidgetFromDefinition()` using its metadata defaults and default grid size.
- The menu shows loading, unavailable remote, empty, and filtered-empty states, and retry reloads `WidgetCatalog`.

## Compact mobile workbench

- Below the `lg` breakpoint (900px), `WorkspacePage` switches to compact mode using `DsMediaQueryService` and `dsBreakpointDownQuery("lg")`.
- In compact mode `WorkspaceCompactBar` shows a navigation button and the active workspace, and `WorkspaceDrawer` renders the workspace sidebar inside an overlay drawer built from `ds-sidenav-container` in `over` mode.
- `WorkspaceGrid` switches to `WorkspaceGridStack` in compact mode, which renders widgets as a vertically scrolling full-width stack inside the workspace grid area instead of Gridster, ordered by layout `y` then `x`.
- Each expanded stacked card derives its height from the saved row count through `widgetStackHeightForRows()`, collapsed cards use `WIDGET_STACK_COLLAPSED_HEIGHT`, and both keep the persisted 12-column layout unchanged, so desktop Gridster behavior and stored layouts stay compatible.
- Workspace admins can reorder stacked widgets with move up and move down buttons; `WorkspaceGridStack` emits the new upper and lower widget pair and `WorkspaceGrid` swaps layouts through `findAvailableLayout` so the pair stays non-overlapping while other widgets keep their positions.
- The widget menu renders docked to the workspace main area in compact mode, hiding drag and collapse controls, and dialogs use the responsive `ds-dialog` bottom-sheet presentation below `sm`.
- Above `lg`, the existing resizable sidebar, Gridster 12-column layout, drag handles, and resize handles remain; the sidebar scrolling layout toggle is not rendered in the compact drawer because the stack already scrolls.
- Compact viewports use the mobile stacked layout instead of the desktop Gridster layout; see [ADR 0006](../../../docs/adr/0006-showcase-shell-workbench-and-mobile.md).

## State and lifetime

[workbench.store.ts](../src/app/features/workbench/state/workbench/workbench.store.ts) is a feature-scoped `WorkbenchStore` provided on the shell route in [app.routes.ts](../src/app/app.routes.ts).
[workbench.store.ts](../src/app/features/workbench/state/workbench/workbench.store.ts) loads persisted widget instances through [workbench.persistence.ts](../src/app/features/workbench/state/workbench/workbench.persistence.ts) with `rxResource()`, overlays local edits in a signal keyed by `workspaceId`, and exposes readonly state plus intent methods for adding, removing, updating metadata, and updating layout.
[widget-layout.ts](../src/app/features/workbench/state/workbench/widget-layout.ts) contains pure helpers that clamp sizes, find the first free grid position, and generate widget UUIDs, while the store debounces and serializes backend saves with RxJS operators.

Widget instances are added directly from the floating widget menu, `WidgetEditorDialog` edits widgets in the active workspace page and also supports add mode, and opening an app tab ensures its catalog workspace `widgetTypes` in every workspace definition through `ensureWidgetFromDefinition()`.
Shared composition definitions live in the local backend at `/api/compositions` with stable app, workspace and placement IDs, layout and required versioned interop links, while per-user placements and layout live in `/api/me/workspace-widgets`; the host creates per-user placements from catalog `widgetTypes`.
Workspace admins author shared compositions through the admin-only `Compositions` tab, catalogue search, versioned import and export and revision-checked publication records in `/api/environments/:environment/compositions`; workflow maintainers retain the composition API without the shell authoring UI; see [compositions.md](./compositions.md) and [ADR 0008](../../../docs/adr/0008-project-ownership-workflows-compositions-and-lifecycle.md).
Composition writes and publications are revision-checked and validated against the app catalog, project registry, data-only widget metadata catalogue and environment catalogue snapshot, so unavailable, restricted or incompatible references fail before publication; the shared record model is recorded in [ADR 0008](../../../docs/adr/0008-project-ownership-workflows-compositions-and-lifecycle.md).
Collapsed widget types are stored per user by `WidgetCollapseStore` in [widget-collapse.store.ts](../src/app/core/state/widget-collapse.store.ts) through [widget-collapse.persistence.ts](../src/app/core/state/widget-collapse.persistence.ts) and `/api/me/widget-collapse`; they hydrate during session initialization, save with a debounced serialized queue, and reset on logout.
Because collapse is type-scoped rather than placement-scoped, removing a widget or workspace intentionally leaves the user's collapsed type preference in place for future placements of that type.
Removing a widget deletes it from the store, clears its entry in `SharedStateService`, and calls `WidgetStateStore.removeWidget({ appId, workspaceId, widgetId })` so every saved widget state slice, including grid snapshots, for that placement is pruned.
Removing one placement leaves widget state for other placements of the same widget type in the same or other workspaces untouched, because state keys include the widget instance UUID, while widget collapse preferences are shared by widget type.

- Every widget edit saves the full workspace widget map to `/api/me/workspace-widgets` through a serialized, debounced write queue, so edits survive tab switches and reloads for the signed-in user.
- `WorkbenchPersistence` parses and serializes the optional placement `frame` object with boolean `hideHeader` and `transparentBackground` keys, and the local backend rejects malformed frame payloads with HTTP `400` while preserving valid overrides.
  The store exposes `loading`, `loadError`, and `saveError` signals for debugging and retry decisions.
  Workspace metadata and workspace add, edit, and delete actions save through `AppCatalogStore` to the shared backend catalog and survive reloads for every user.
  When the catalog changes, open app tabs derive from catalog cards in [shell-navigation.store.ts](../src/app/shell/state/shell-navigation.store.ts) and catalog cleanup prunes dependent state; removed workspaces drop their `WorkbenchStore` widgets, `WidgetStateStore` slices, and `WorkspaceSelectionStore` selections, and removed apps also drop their `AppChannelStore` selection and `InteropService` routing.
  Deleting a workspace or app in the backend also prunes matching per-user workspace widgets, migrated workspace metadata overrides, and widget state snapshot entries.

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

- Widget drag starts only from the `.widget-drag-handle` drag handle inside the widget frame header because `draggable.ignoreContent` is enabled, keeping widget controls and inputs interactive.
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
