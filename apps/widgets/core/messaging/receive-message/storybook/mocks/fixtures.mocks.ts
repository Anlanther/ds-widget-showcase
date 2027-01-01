import {
    InteropMessageType,
    type InteropMessageEnvelope,
} from "@interop/interop";

export const RECEIVE_MESSAGE_FIXTURE_MESSAGES: readonly InteropMessageEnvelope[] =
    [
        {
            type: InteropMessageType.Info,
            payload: { text: "Rebalance completed for the Core Portfolio." },
            sender: {
                appId: "core-dashboard",
                workspaceId: "widget-showcase-interactions",
                widgetId: "send-message-1",
            },
            sentAt: 1765900740000,
        },
        {
            type: InteropMessageType.Warning,
            payload: {
                text: "Quote volume for EURUSD moved above the alert threshold.",
            },
            sender: {
                appId: "core-dashboard",
                workspaceId: "widget-showcase-interactions",
                widgetId: "send-message-1",
            },
            sentAt: 1765900800000,
        },
        {
            type: InteropMessageType.CoreDemo,
            payload: {
                source: "core-chart",
                topic: "point-selected",
                detail: 'Chart point "EURUSD" in Quote volume: 24500000',
            },
            sender: {
                appId: "core-dashboard",
                workspaceId: "widget-showcase-interactions",
                widgetId: "core-chart-1",
            },
            sentAt: 1765900920000,
        },
    ];
