export const HOST_CONTRACT: readonly string[] = [
    "Host inputs: appId, workspaceId, widgetId, onAction, optional readOnly, and optional dialog context.",
    "Interop: subscribes to InteropMessageType.ConfigEndpoint with a ConfigEndpointPayload { url }; messages for other endpoints are ignored.",
    "Host actions: no host actions are emitted; Reload and Retry reload the endpoint inside the widget.",
    "Service: CoreDemoService.getChartConfig(url) validates the endpoint path and returns a random config after shared mock latency.",
    "State: transient placement state only; no persisted widget state.",
];
