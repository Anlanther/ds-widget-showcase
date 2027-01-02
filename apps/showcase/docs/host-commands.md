# Host Commands, Navigation Lock, and Notifications

Showcase exposes showcase-level capabilities to all widget remotes through `HostCommandService` from `@interop/interop`.
[ShowcaseHostBridge](../src/app/core/host/showcase-host-bridge.ts) implements the host handler and connects while the shell route is active.
The `showcase-console` widget is the demo surface for available commands, but any widget can inject the service.
See [ADR 0003](../../../docs/adr/0003-widget-remotes-contract-and-interop.md) and [shared host commands](../../../libs/interop/docs/host-commands.md).

## Commands

- `HostCommandType.AppOpen` (`app.open`) validates the target app and optional workspace against access decisions, rejects hidden or locked targets, allows read-only targets, checks the navigation lock, opens or activates the app tab, and selects the target workspace.
- `HostCommandType.NavigationSetLocked` (`navigation.setLocked`) requires the `workspace-admin` role and updates `NavigationLockService.locked`.
- `HostCommandType.NotificationShow` (`notification.show`) validates the message, variant, and surface, adds bell notifications to `NotificationCenterService`, and shows snackbars through `DsSnackbarService`.
- `HostCommandType.WidgetDialogOpen` (`widget.openDialog`) validates the payload including optional `movable` and `confirmClose` booleans, resolves the target widget by `widgetType` through `WidgetCatalog`, checks access for the active workspace, and opens a host-owned resizable window rendered with `RemoteWidget` and the host-owned window frame; see [widget-dialogs.md](./widget-dialogs.md).

The host advertises apps from the shared backend catalog through `AppCatalogStore.cards()`, merging open tab workspaces or `createAppTab(card)` workspaces into `HostAppTarget` entries.
Catalog edits and deletions update host targets reactively, and `app.open` resolves cards from the catalog, so a deleted app returns `{ ok: false, reason }`.
Host command failures return `{ ok: false, reason }` so widgets can display inline feedback.

## Admin workspace access editing

[HostAccessAdminService](../../../libs/interop/docs/host-commands.md) connects the host-owned `AccessPolicyStore` to widgets for admin access-policy editing.
[ShowcaseHostBridge](../src/app/core/host/showcase-host-bridge.ts) connects the handler and exposes unfiltered targets, current policies, principals, saving/error state, and save/remove intents.
The admin-only `showcase-console` widget uses it to hide, lock, or make read-only selected workspaces without importing host feature code or calling HTTP directly.

## Navigation lock

[NavigationLockService](../src/app/core/state/navigation-lock.service.ts) is a root singleton with session-only state reset on logout.
While locked, showcase blocks:

- top tab bar tab changes and active tab close
- opening apps from the Apps Directory and My apps views
- switching between the Apps Directory and My apps views in the Apps tab
- workspace switches in the workspace sidebar
- direct URL changes and browser back and forward via URL reconciliation
- `app.open` commands from every widget

Inactive tab close remains allowed because the visible page does not change.
Logout remains allowed as an escape hatch and resets the lock and notification state.
Blocked user navigation shows a warning snackbar with `Navigation is locked by the showcase host.`, and the top bar displays a `Navigation locked` status indicator.
Blocked `app.open` commands return a failure result instead of showing the user navigation snackbar, so the calling widget can show inline feedback.

State ownership:

- [ShellNavigationStore](../src/app/shell/state/shell-navigation.store.ts) owns navigation intents, URL reconciliation, admin-only tab checks, and lock checks; [shell-navigation.state.ts](../src/app/shell/state/shell-navigation.state.ts) owns ordered open app IDs, the active tab, the Apps Directory/My apps view, and derived open tabs and active fixed pages, while [shell-catalog-sync.ts](../src/app/shell/state/shell-catalog-sync.ts) performs catalog cleanup and widget ensuring.
- [WorkspaceSelectionStore](../src/app/features/workbench/state/workspace-selection/workspace-selection.store.ts) stores selected workspace IDs keyed by tab ID.
- [WorkspacePage](../src/app/features/workbench/workspace-page.ts) reads its workspace selection from the store and checks the lock before changing workspace.

## Notifications

[NotificationCenterService](../src/app/core/state/notification-center.service.ts) stores session-only notifications newest first, tracks unread count, and provides mark-read, mark-all-read, remove, and clear intents.
Auth logout clears notification history and resets the navigation lock.

The `ds-tab-bar` end slot renders `app-notification-center` from [notification-center](../src/app/shell/components/notification-center/notification-center.ts).
The bell button label is `Notifications` with unread count `0`, or `Notifications, N unread` when unread items exist, and shows a badge only when the unread count is greater than zero.
The bell trigger is a non-modal anchored `ds-popover` whose header owns the dialog chrome, close action, outside and Escape dismissal, and focus restore; the unread badge projects into the popover header meta slot.
The projected `NotificationPanel` shows notifications newest first with unread state, variant, timestamp, per-item mark-read and remove actions, `Mark all as read`, `Clear`, and an empty state.
Snackbar notifications use `DsSnackbarService` with the same variant values and a four-second duration.

## Seeded app workspaces

The shared app catalog seeds per-workspace definitions with workspace keys, labels, icons, descriptions, and widget types.
[app-catalog.seed.mjs](../../../tools/local-backend/catalog/seed.mjs) seeds `core-dashboard` with:

- `widget-showcase-interactions` workspace: places `showcase-console`, `send-message`, `receive-message`, and `message-logger`.
- `typical-dashboard` workspace: places `core-filter`, `grid-demo`, and `chart-demo`.
- `ai-demo` workspace: places `ai-chat-demo` and `core-doc-viewer`.

Seeded catalog workspaces use IDs of the form `app:<appId>:<workspaceKey>`, for example `app:core-dashboard:typical-dashboard`.
Admins can add, edit, or delete workspaces in the catalog, and host app targets reflect the updated catalog workspaces.
[app-identity.ts](../src/app/core/state/app-identity.ts) exports the stable `app:<appId>` tab ID, `app:<appId>:<workspaceKey>` workspace ID, and app ID helpers used by the shell and host bridge.
`ShellCatalogSync.ensureAppWidgets()` ensures widgets for every workspace in a tab, not only the first workspace, once persisted workspace widgets and widget catalog metadata are ready.

## Debugging

The `__showcase` dev bridge exposes `hostBridge`, `widgetDialogs`, `navigationLock`, and `notifications` alongside existing services.
Useful intent methods to break on include `ShowcaseHostBridge.execute`, `WidgetDialogStore.open`, `close`, `closeAll`, `finalize`, `NavigationLockService.setLocked`, `NotificationCenterService.push`, `ShellNavigationStore.openApp`, `ShellNavigationStore.selectTab`, `ShellNavigationStore.selectAppsView`, and `ShellNavigationStore.closeTab`.

## Related code

- [host-command.model.ts](../../../libs/interop/src/lib/host-command/host-command.model.ts) - shared host command enum, payload types, and handler contract.
- [host-command.service.ts](../../../libs/interop/src/lib/host-command/host-command.service.ts) - shared host command transport.
- [host-commands.md](../../../libs/interop/docs/host-commands.md) - shared host command contract documentation.
- [showcase-host-bridge.ts](../src/app/core/host/showcase-host-bridge.ts) - showcase command handler and catalog-backed app target computation.
- [app-catalog.store.ts](../src/app/features/apps/state/app-catalog/app-catalog.store.ts) - shared app and workspace catalog state used for host targets and app opening.
- [app-catalog.seed.mjs](../../../tools/local-backend/catalog/seed.mjs) - seeded catalog apps and workspaces.
- [shell-navigation.store.ts](../src/app/shell/state/shell-navigation.store.ts), [shell-navigation.state.ts](../src/app/shell/state/shell-navigation.state.ts), and [shell-catalog-sync.ts](../src/app/shell/state/shell-catalog-sync.ts) - shell navigation intents and lock enforcement, tab state, and catalog cleanup and widget ensuring.
- [workspace-selection.store.ts](../src/app/features/workbench/state/workspace-selection/workspace-selection.store.ts) - per-tab workspace selection.
- [notification-center.ts](../src/app/shell/components/notification-center/notification-center.ts) - notification bell `ds-popover` wrapper and unread state.
- [notification-panel.ts](../src/app/shell/components/notification-center/notification-panel.ts) - notification list and actions.
- [widget-dialogs.md](./widget-dialogs.md) - widget dialog trigger, validation, rendering, sizing, and cleanup.
- [widget-dialog.store.ts](../src/app/features/workbench/state/widget-dialog/widget-dialog.store.ts) - host dialog state, target resolution, and instance finalization.
- [widget-dialog-host.ts](../src/app/features/workbench/components/widget-dialog/widget-dialog-host.ts) - host dialog renderer.
- [showcase-console.md](../../widgets/core/diagnostics/showcase-console/docs/showcase-console.md) - demo widget documentation.
