export const HOST_CONTRACT: readonly string[] = [
    "Host inputs: appId, workspaceId, widgetId, onAction, optional readOnly, and optional dialog context.",
    "Host actions: the widget declares onAction but does not emit host actions; the host owns dialog chrome and closing.",
    "Host commands: none; ai-chat-demo opens this widget through HostCommandType.WidgetDialogOpen.",
    "Interop: no published or subscribed message types.",
    "Dialog context: url is required; optional title and kind (pdf or web) refine the source.",
];
