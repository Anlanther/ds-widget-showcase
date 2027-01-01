import {
    InteropMessageType,
    type InteropMessageEnvelope,
} from "@interop/interop";

export const MESSAGE_LOGGER_FIXTURE_MESSAGES: readonly InteropMessageEnvelope[] =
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
            type: InteropMessageType.Alert,
            payload: {
                text: "Navigation lock is enabled by the demo operator.",
            },
            sender: {
                appId: "core-dashboard",
                workspaceId: "widget-showcase-interactions",
                widgetId: "send-message-1",
            },
            sentAt: 1765900860000,
        },
        {
            type: InteropMessageType.CoreDemo,
            payload: {
                source: "core-grid",
                topic: "cell-action",
                detail: 'Grid action "broadcast" on ORD-2026-1001',
            },
            sender: {
                appId: "core-dashboard",
                workspaceId: "widget-showcase-interactions",
                widgetId: "core-grid-1",
            },
            sentAt: 1765900920000,
        },
    ];
