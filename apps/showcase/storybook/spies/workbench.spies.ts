import { fn } from "storybook/test";

export const channelSelectorChannelSelect = fn().mockName(
    "channel-selector.channelSelect",
);

export const remoteWidgetAction = fn().mockName("remote-widget.action");
export const remoteWidgetEdit = fn().mockName("remote-widget.edit");
export const remoteWidgetRemove = fn().mockName("remote-widget.remove");
export const remoteWidgetToggleCollapse = fn().mockName(
    "remote-widget.toggleCollapse",
);
export const remoteWidgetClose = fn().mockName("remote-widget.close");
export const remoteWidgetToggleMaximize = fn().mockName(
    "remote-widget.toggleMaximize",
);
export const remoteWidgetMoveStart = fn().mockName("remote-widget.moveStart");

export const widgetDialogCloseConfirmCancelled = fn().mockName(
    "widget-dialog-close-confirm.cancelled",
);
export const widgetDialogCloseConfirmConfirmed = fn().mockName(
    "widget-dialog-close-confirm.confirmed",
);
export const widgetEditorSaved = fn().mockName("widget-editor-dialog.saved");
export const widgetMenuClose = fn().mockName("widget-menu.close");
export const widgetMenuNotice = fn().mockName("widget-menu.notice");

export const workspaceCompactBarOpenDrawer = fn().mockName(
    "workspace-compact-bar.openDrawer",
);
export const workspaceDeleteDialogDismiss = fn().mockName(
    "workspace-delete-dialog.dismiss",
);
export const workspaceDeleteDialogConfirmed = fn().mockName(
    "workspace-delete-dialog.confirmed",
);
export const workspaceEditorSaved = fn().mockName(
    "workspace-editor-dialog.saved",
);

export const workspaceGridEditWidget = fn().mockName(
    "workspace-grid.editWidget",
);
export const workspaceGridRemoveWidget = fn().mockName(
    "workspace-grid.removeWidget",
);
export const workspaceGridWidgetAction = fn().mockName(
    "workspace-grid.widgetAction",
);
export const workspaceGridCanvasLayoutChange = fn().mockName(
    "workspace-grid-canvas.layoutChange",
);
export const workspaceGridCanvasWidgetAction = fn().mockName(
    "workspace-grid-canvas.widgetAction",
);
export const workspaceGridCanvasFrameAction = fn().mockName(
    "workspace-grid-canvas.frameAction",
);
export const workspaceGridStackWidgetAction = fn().mockName(
    "workspace-grid-stack.widgetAction",
);
export const workspaceGridStackFrameAction = fn().mockName(
    "workspace-grid-stack.frameAction",
);
export const workspaceGridStackReorder = fn().mockName(
    "workspace-grid-stack.reorder",
);
export const workspaceWidgetSlotAction = fn().mockName(
    "workspace-widget-slot.action",
);
export const workspaceWidgetSlotFrameAction = fn().mockName(
    "workspace-widget-slot.frameAction",
);
export const workspaceWidgetSlotToggleMaximize = fn().mockName(
    "workspace-widget-slot.toggleMaximize",
);

export const workspaceDrawerWorkspaceSelect = fn().mockName(
    "workspace-drawer.workspaceSelect",
);
export const workspaceDrawerWidgetMenuToggle = fn().mockName(
    "workspace-drawer.widgetMenuToggle",
);
export const workspaceDrawerAddWorkspace = fn().mockName(
    "workspace-drawer.addWorkspace",
);
export const workspaceDrawerEditWorkspace = fn().mockName(
    "workspace-drawer.editWorkspace",
);
export const workspaceDrawerDeleteWorkspace = fn().mockName(
    "workspace-drawer.deleteWorkspace",
);
export const workspaceDrawerWorkspaceAccessRequested = fn().mockName(
    "workspace-drawer.workspaceAccessRequested",
);
export const workspaceDrawerChannelSelect = fn().mockName(
    "workspace-drawer.channelSelect",
);

export const workspaceSidebarWorkspaceSelect = fn().mockName(
    "workspace-sidebar.workspaceSelect",
);
export const workspaceSidebarWidgetMenuToggle = fn().mockName(
    "workspace-sidebar.widgetMenuToggle",
);
export const workspaceSidebarScrollLayoutChange = fn().mockName(
    "workspace-sidebar.scrollLayoutChange",
);
export const workspaceSidebarAddWorkspace = fn().mockName(
    "workspace-sidebar.addWorkspace",
);
export const workspaceSidebarEditWorkspace = fn().mockName(
    "workspace-sidebar.editWorkspace",
);
export const workspaceSidebarWorkspaceAccessRequested = fn().mockName(
    "workspace-sidebar.workspaceAccessRequested",
);
export const workspaceSidebarDeleteWorkspace = fn().mockName(
    "workspace-sidebar.deleteWorkspace",
);
export const workspaceSidebarChannelSelect = fn().mockName(
    "workspace-sidebar.channelSelect",
);
