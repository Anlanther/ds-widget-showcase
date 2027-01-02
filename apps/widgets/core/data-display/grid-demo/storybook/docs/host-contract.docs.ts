export const HOST_CONTRACT: readonly string[] = [
    "Host inputs: appId, workspaceId, widgetId, onAction, optional readOnly, and optional dialog context (not consumed by this widget).",
    "Host actions: notify actions report cell broadcasts, dialog command failures, and save failures through onAction.",
    "Host commands: non-action cell clicks execute HostCommandType.WidgetDialogOpen for chart-demo with orderId, reference, instrumentId, and symbol context.",
    "Interop: cell broadcasts publish InteropMessageType.CoreDemo with a core.demo.v1 CoreDemoPayload.",
    "State: editable, server, finance, HR, inventory, and performance grid state persists through WidgetStateService using gridStateKey per placement.",
    "Demo data: finance, HR, inventory, and performance load through CoreDemoService using resource() with retryable simulated query failures.",
];
