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
        widgetTypes: ["send-message", "receive-message", "message-logger"],
    },
];
