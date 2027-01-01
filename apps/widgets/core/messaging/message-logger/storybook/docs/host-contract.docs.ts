export const HOST_CONTRACT: readonly string[] = [
    "Host inputs: appId, workspaceId, widgetId, onAction, optional readOnly, and optional dialog context (not consumed by this widget).",
    "Host actions: the widget declares onAction but does not emit host actions.",
    "Interop: subscribes to message.info, message.warning, message.alert, and core.demo.v1 through injectInterop and subscribeAll.",
    "Interop: never publishes messages.",
    "State: keeps logged entries only in component signals with no persisted widget state.",
];

export const HOST_CONTRACT_SECTION = [
    "## Host contract",
    "",
    ...HOST_CONTRACT.map((item) => `- ${item}`),
].join("\n");
