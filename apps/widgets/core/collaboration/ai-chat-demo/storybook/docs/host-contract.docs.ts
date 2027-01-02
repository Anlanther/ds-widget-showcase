export const HOST_CONTRACT: readonly string[] = [
    "Host inputs: appId, workspaceId, widgetId, onAction, optional readOnly, and optional dialog context (not consumed by this widget).",
    "Host actions: notify actions report source link validation failures and host command failures through onAction.",
    "Host commands: source activation executes HostCommandType.WidgetDialogOpen for core-doc-viewer with url, title, and kind context.",
    "Interop: the widget declares no published or subscribed message types; streaming uses ChatService through AiChatDemoStore.",
    "Transport: AiChatDemoStore implements ChatTransport and provideWkChatTransport so shared chat components render widget state.",
];
