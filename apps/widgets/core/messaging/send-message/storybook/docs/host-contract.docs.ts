export const HOST_CONTRACT: readonly string[] = [
    "Host inputs: appId, workspaceId, widgetId, onAction, optional readOnly, and optional dialog context (not consumed by this widget).",
    "Host actions: sending emits a notify action with the sent message label through onAction.",
    "Interop: publishes createInteropMessage for message.info, message.warning, or message.alert with a text payload.",
    "Interop: does not subscribe to messages.",
    "State: draft, sent count, last sent label, and message type stay in transient component signals with no persistence.",
];

export const HOST_CONTRACT_SECTION = [
    "## Host contract",
    "",
    ...HOST_CONTRACT.map((item) => `- ${item}`),
].join("\n");
