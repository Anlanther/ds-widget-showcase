import { DateService } from "../../date-service.mjs";
import { loadConfiguredAppSeeds } from "../../projects/records/app-seeds.mjs";

function configuredSeedApps(now) {
    const { apps, errors } = loadConfiguredAppSeeds();
    if (errors.length > 0) {
        throw new Error(
            `Configured app seeds are invalid:\n- ${errors.join("\n- ")}`,
        );
    }
    return apps.map((app) => ({
        ...app,
        origin: "builtin",
        workspaces: app.workspaces.map((workspace) => ({
            ...workspace,
            createdAt: now,
            updatedAt: now,
        })),
        createdAt: now,
        updatedAt: now,
    }));
}

/** Returns the initial shared app catalog seeded from the showcase built-in apps. */
export function createSeedCatalog() {
    const now = DateService.nowISO();
    return {
        seeded: true,
        apps: [
            {
                id: "builtin:interopability-test",
                slug: "interopability-test",
                name: "Interopability Test",
                description:
                    "Send, receive, and log messages together across one workspace.",
                category: "Messaging",
                tags: ["messaging", "pub-sub", "test"],
                icon: "layers",
                iconTone: "primary",
                origin: "builtin",
                workspaces: [
                    {
                        key: "workspace",
                        label: "Interopability Test",
                        icon: "layers",
                        description:
                            "Send, receive, and log messages together across one workspace.",
                        layoutMode: "fit",
                        widgetTypes: [
                            "send-message",
                            "receive-message",
                            "message-logger",
                        ],
                        createdAt: now,
                        updatedAt: now,
                    },
                ],
                createdAt: now,
                updatedAt: now,
            },
            {
                id: "builtin:console-lab",
                slug: "console-lab",
                name: "Console Lab",
                description:
                    "Exercise host navigation, workspace targeting, and notifications from one workspace.",
                category: "Developer tools",
                tags: ["console", "navigation", "notifications", "demo"],
                icon: "code",
                iconTone: "primary",
                origin: "builtin",
                workspaces: [
                    {
                        key: "console",
                        label: "Console",
                        icon: "code",
                        description:
                            "Host command controls for navigation, locking, and notifications.",
                        layoutMode: "fit",
                        widgetTypes: ["showcase-console"],
                        createdAt: now,
                        updatedAt: now,
                    },
                    {
                        key: "activity",
                        label: "Activity",
                        icon: "bell",
                        description:
                            "Messaging workspace used to verify workspace targeting.",
                        layoutMode: "fit",
                        widgetTypes: [
                            "send-message",
                            "receive-message",
                            "message-logger",
                        ],
                        createdAt: now,
                        updatedAt: now,
                    },
                ],
                createdAt: now,
                updatedAt: now,
            },
            {
                id: "builtin:orders",
                slug: "orders",
                name: "Orders",
                description:
                    "Inspect, edit, and chart order data in a shared workspace.",
                category: "Trading",
                tags: ["orders", "grid", "charts", "data", "editing"],
                icon: "grid",
                iconTone: "primary",
                origin: "builtin",
                workspaces: [
                    {
                        key: "orders",
                        label: "Orders",
                        icon: "grid",
                        description:
                            "Editable and server-paged order grids with persisted column state beside order charts.",
                        layoutMode: "fit",
                        widgetTypes: ["core-grid", "core-chart"],
                        createdAt: now,
                        updatedAt: now,
                    },
                ],
                createdAt: now,
                updatedAt: now,
            },
            {
                id: "builtin:ai-chat",
                slug: "ai-chat",
                name: "AI Chat",
                description:
                    "Stream a conversation with a local mock assistant.",
                category: "Assistant",
                tags: ["ai", "chat", "streaming", "markdown"],
                icon: "sparkles",
                iconTone: "primary",
                origin: "builtin",
                workspaces: [
                    {
                        key: "assistant",
                        label: "Assistant",
                        icon: "sparkles",
                        description:
                            "Streaming mock assistant with conversation history and attachments.",
                        layoutMode: "fit",
                        widgetTypes: ["core-chat"],
                        createdAt: now,
                        updatedAt: now,
                    },
                ],
                createdAt: now,
                updatedAt: now,
            },
            ...configuredSeedApps(now),
        ],
    };
}
