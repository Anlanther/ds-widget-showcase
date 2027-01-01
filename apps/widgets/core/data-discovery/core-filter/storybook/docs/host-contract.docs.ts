export const HOST_CONTRACT: readonly string[] = [
    "Host inputs: appId, workspaceId, widgetId, onAction, optional readOnly, and optional dialog context (not consumed by this widget).",
    "Host actions: broadcast emits a notify action with the filter summary through onAction.",
    "Interop: Broadcast filters publishes InteropMessageType.Info with a text payload on the app channel.",
    "State: filter state persists under widget state key filters with schema version 1, using host seed and default fallback.",
    "Dialog context: not consumed; the widget is workspace-oriented.",
];

export const HOST_CONTRACT_SECTION = [
    "## Host contract",
    "",
    ...HOST_CONTRACT.map((item) => `- ${item}`),
].join("\n");
