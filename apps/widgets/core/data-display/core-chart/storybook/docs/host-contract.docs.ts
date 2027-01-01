export const HOST_CONTRACT: readonly string[] = [
    "Host inputs: appId, workspaceId, widgetId, onAction, optional readOnly, and optional dialog context.",
    "Host actions: point selection emits a notify action through onAction; host command failures are not used.",
    "Interop: point selection publishes InteropMessageType.CoreDemo with a core.demo.v1 CoreDemoPayload.",
    "Dialog context: optional orderId, reference, instrumentId, and symbol values label the readout and scope orders and quotes.",
    "State: mode persists under the widget state key state and chart view state persists with chartStateKey per chart id.",
];

export const HOST_CONTRACT_SECTION = [
    "## Host contract",
    "",
    ...HOST_CONTRACT.map((item) => `- ${item}`),
].join("\n");
