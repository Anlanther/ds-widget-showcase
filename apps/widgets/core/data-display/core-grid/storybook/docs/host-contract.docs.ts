export const HOST_CONTRACT: readonly string[] = [
    "Host inputs: appId, workspaceId, widgetId, onAction, optional readOnly, and optional dialog context (not consumed by this widget).",
    "Host actions: notify actions report cell broadcasts, dialog command failures, and save failures through onAction.",
    "Host commands: non-action cell clicks execute HostCommandType.WidgetDialogOpen for core-chart with orderId, reference, instrumentId, and symbol context.",
    "Interop: cell broadcasts publish InteropMessageType.CoreDemo with a core.demo.v1 CoreDemoPayload.",
    "State: editable and server grid state persist through WidgetStateService using gridStateKey per placement.",
];

export const HOST_CONTRACT_SECTION = [
    "## Host contract",
    "",
    ...HOST_CONTRACT.map((item) => `- ${item}`),
].join("\n");
