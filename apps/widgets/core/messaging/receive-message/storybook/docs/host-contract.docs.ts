export const HOST_CONTRACT: readonly string[] = [
    "Host inputs: appId, workspaceId, widgetId, onAction, optional readOnly, and optional dialog context (not consumed by this widget).",
    "Host actions: the widget declares onAction but does not emit host actions.",
    "Interop: subscribes with subscribeMany to the selected message.info, message.warning, message.alert, and core.demo.v1 types.",
    "Interop: never publishes messages.",
    "State: subscriptions and up to 40 received messages persist under widget state key state with schema version 1.",
];

export const HOST_CONTRACT_SECTION = [
    "## Host contract",
    "",
    ...HOST_CONTRACT.map((item) => `- ${item}`),
].join("\n");
