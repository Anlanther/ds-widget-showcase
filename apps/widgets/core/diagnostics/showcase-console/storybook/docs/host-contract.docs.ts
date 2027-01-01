export const HOST_CONTRACT: readonly string[] = [
    "Host inputs: appId, workspaceId, widgetId, onAction, optional readOnly, and optional dialog context (not consumed by this widget).",
    "Host commands: executes AppOpen, NavigationSetLocked, and NotificationShow through HostCommandService with result status banners.",
    "Host access: ConsoleAccess saves and reloads host access policies through HostAccessAdminService.",
    "Host actions: the widget does not emit onAction notifications; section results render inline banners.",
    "Interop: no published or subscribed message types.",
];

export const HOST_CONTRACT_SECTION = [
    "## Host contract",
    "",
    ...HOST_CONTRACT.map((item) => `- ${item}`),
].join("\n");
