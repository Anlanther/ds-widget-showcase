export const HOST_CONTRACT: readonly string[] = [
    "Host inputs: appId, workspaceId, widgetId, onAction, optional readOnly, optional features, and optional dialog context.",
    "Host actions: broadcast emits a notify action with the filter summary through onAction.",
    "Frame header: CoreFilter registers a header template with WidgetHeaderSlotService using host identity; the host renders it in the frame header or a headerless strip when hideHeader is set.",
    "Interop: Broadcast filters publishes InteropMessageType.Info with a text payload on the app channel.",
    "State: filter state persists under widget state key filters with schema version 1, using host seed and default fallback.",
    "Layout: the stacked or horizontal layout preference persists under widget state key layout with schema version 1.",
    "Snapshots: saved filter snapshots persist under widget state key snapshots with schema version 1 and the core-filter saveStates feature.",
    "Dialog context: not consumed; snapshot controls are hidden when the widget renders in a host dialog.",
];
