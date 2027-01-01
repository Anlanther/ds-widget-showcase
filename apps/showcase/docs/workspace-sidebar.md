# Workspace Sidebar and Widget Menu

The workspace sidebar hosts workspace navigation, workspace management, the app channel selector, and the floating widget menu trigger.
Grid layout and widget metadata live in [workspace-widgets.md](./workspace-widgets.md), and compact mobile stacking lives in [workspace-compact-mobile.md](./workspace-compact-mobile.md).
Role and capability evaluation live in [auth-and-access.md](./auth-and-access.md), and sidebar state ownership lives in [state-ownership.md](./state-ownership.md).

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
- The mock backend currently exposes only the `workspace-admin` role, which grants `manageWidgets`, `manageWorkspaces`, `manageApps`, `manageAccess`, and `switchAppChannel`; future roles may grant subsets of those capabilities.
- [access.service.ts](../src/app/core/state/access.service.ts) exposes readonly `role`, `canManageWidgets`, `canManageWorkspaces`, `canManageApps`, and `canSwitchAppChannel` computed signals derived from the session, so components do not check group or role names.
- The sidebar renders the `Actions` section with `Widgets`, `Add workspace`, `Edit workspace`, and `Delete workspace` only when the signed-in role has `manageWidgets` or `manageWorkspaces`; roles without those capabilities do not see the section.
- The workspace editor dialog, sidebar workspace actions, scrolling layout toggle, and workspace delete confirmation are gated by `canManageWorkspaces()`, and the add, edit, and layout toggle actions save through `AppCatalogStore`.
- The host-owned workspace frame hides drag handles, edit, and remove actions for roles without `manageWidgets` and for locked widgets, because the workspace grid passes `manageable` only when management is allowed and the widget is not locked.
- The workspace grid is read-only for roles without `manageWidgets`, so widget layout changes stay under the same role; `WorkspaceGrid` omits hidden widgets and the Gridster canvas disables drag and resize for locked widgets.
- The local backend rejects `PUT /api/me/workspace-widgets` without `manageWidgets`, workspace catalog writes under `/api/apps/:appId/workspaces` without `manageWorkspaces`, and app catalog writes under `/api/apps` without `manageApps` with HTTP `403`; see [auth-and-access.md](./auth-and-access.md) for the access model.

## Floating widget menu

- [widget-menu.ts](../src/app/features/workbench/components/widget-menu/widget-menu.ts) composes catalog and access filtering, placed counts, filter state, and add and retry actions.
- [widget-menu-panel.controller.ts](../src/app/features/workbench/components/widget-menu/widget-menu-panel.controller.ts) owns floating panel pointer drag, keyboard movement, parent and host measurement, bounds clamping, and resize re-clamping.
- [widget-menu-item-drag.controller.ts](../src/app/features/workbench/components/widget-menu/widget-menu-item-drag.controller.ts) owns item drag activation, pointer capture, Escape cancellation, placement preview lifecycle, and post-drag click suppression.
- Pure menu filtering and grouping live in [widget-menu-filters.utils.ts](../src/app/features/workbench/components/widget-menu/utils/widget-menu-filters.utils.ts), position math lives in [widget-menu-position.utils.ts](../src/app/features/workbench/components/widget-menu/utils/widget-menu-position.utils.ts), and shared menu constants live in [widget-menu.constants.ts](../src/app/features/workbench/components/widget-menu/constants/widget-menu.constants.ts).
- The widget menu opens from the workspace sidebar action button and closes from the sidebar button, the menu close button, or workspace navigation.
- The widget menu can be collapsed from its header while staying open, and it floats over the active workspace inside the main workspace area.
- Users can drag it by its header handle with pointer events or move it with arrow keys when the handle has focus.
- The panel position is clamped to the workspace bounds and re-clamped when the workspace or panel resizes.
- The menu indexes discovered widgets from `WidgetCatalog` by `name`, `description`, `type`, `category`, `tags`, and capability group name.
- Search matches across all metadata fields and the capability group name, category chips filter by widget category, and the tag selector narrows by metadata tags.
- Widgets are grouped by capability group when the catalog provides grouping, falling back to `category` when it does not, and show their icon, type, description, tags, locked state, and how many instances are placed in the active workspace.
- Hidden widgets are omitted from the menu, locked widgets are disabled with their reason, and selecting an available widget adds a new instance through `WorkbenchStore.addWidgetFromDefinition()` using its metadata defaults and default grid size.
- Visible items can also be dragged onto the active workspace directly by dragging the item with mouse, touch, or pen. The drop preview and commit share nearest-free-cell placement, edge clamping, scroll-offset mapping, and compact stack handling as described in [workspace-widgets.md](./workspace-widgets.md).
- While dragging in compact mode, the docked menu temporarily hides so the stack is visible, and closing the menu, changing workspaces, pressing Escape, or releasing outside the workbench cancels the drag.
- The menu shows loading, unavailable remote, empty, and filtered-empty states, and retry reloads `WidgetCatalog`.
