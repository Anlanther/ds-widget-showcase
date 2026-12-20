import type { BuiltInApp } from "../models/built-in-app.model";

export const BUILT_IN_APPS: readonly BuiltInApp[] = [
    {
        id: "builtin:interopability-test",
        name: "Interopability Test",
        description:
            "Send, receive, and log messages together across one workspace.",
        category: "Messaging",
        tags: ["messaging", "pub-sub", "test"],
        icon: "layers",
        iconTone: "primary",
        workspaces: [
            {
                key: "workspace",
                label: "Interopability Test",
                icon: "layers",
                description:
                    "Send, receive, and log messages together across one workspace.",
                widgetTypes: [
                    "send-message",
                    "receive-message",
                    "message-logger",
                ],
            },
        ],
    },
    {
        id: "builtin:console-lab",
        name: "Console Lab",
        description:
            "Exercise host navigation, workspace targeting, and notifications from one workspace.",
        category: "Developer tools",
        tags: ["console", "navigation", "notifications", "demo"],
        icon: "code",
        iconTone: "primary",
        workspaces: [
            {
                key: "console",
                label: "Console",
                icon: "code",
                description:
                    "Host command controls for navigation, locking, and notifications.",
                widgetTypes: ["showcase-console"],
            },
            {
                key: "activity",
                label: "Activity",
                icon: "bell",
                description:
                    "Messaging workspace used to verify workspace targeting.",
                widgetTypes: [
                    "send-message",
                    "receive-message",
                    "message-logger",
                ],
            },
        ],
    },
    {
        id: "builtin:orders",
        name: "Orders",
        description:
            "Inspect, edit, and page order data in a shared grid workspace.",
        category: "Trading",
        tags: ["orders", "grid", "data", "editing"],
        icon: "grid",
        iconTone: "primary",
        workspaces: [
            {
                key: "orders",
                label: "Orders",
                icon: "grid",
                description:
                    "Editable and server-paged order grids with persisted column state.",
                widgetTypes: ["core-grid"],
            },
        ],
    },
];
