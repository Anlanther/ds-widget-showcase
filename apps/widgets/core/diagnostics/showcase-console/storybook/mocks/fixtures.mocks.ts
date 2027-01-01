import type {
    HostAccessPolicy,
    HostAccessPrincipals,
    HostAccessTargets,
    HostAppTarget,
} from "@interop/interop";

export const SHOWCASE_CONSOLE_FIXTURE_APPS: readonly HostAppTarget[] = [
    {
        appId: "core-dashboard",
        name: "Core Dashboard",
        icon: "layout-dashboard",
        workspaces: [
            { id: "typical-dashboard", label: "Typical dashboard" },
            { id: "showcase-interactions", label: "Showcase interactions" },
        ],
    },
    {
        appId: "ops-console",
        name: "Ops Console",
        icon: "activity",
        workspaces: [{ id: "monitoring", label: "Monitoring" }],
    },
];

export const SHOWCASE_CONSOLE_FIXTURE_TARGETS: HostAccessTargets = {
    apps: [
        {
            id: "core-dashboard",
            slug: "core-dashboard",
            name: "Core Dashboard",
            icon: "layout-dashboard",
            workspaces: [
                {
                    key: "typical-dashboard",
                    label: "Typical dashboard",
                    description: "Grid, chart, and filter placements.",
                },
                {
                    key: "showcase-interactions",
                    label: "Showcase interactions",
                    description: "Messaging and console widgets.",
                },
            ],
        },
        {
            id: "ops-console",
            slug: "ops-console",
            name: "Ops Console",
            icon: "activity",
            workspaces: [
                {
                    key: "monitoring",
                    label: "Monitoring",
                    description: "Operational monitoring workspace.",
                },
            ],
        },
    ],
    widgetTypes: ["core-grid", "core-chart", "showcase-console"],
};

export const SHOWCASE_CONSOLE_FIXTURE_PRINCIPALS: HostAccessPrincipals = {
    roles: ["admin", "analyst"],
    groups: ["research", "trading"],
};

export const SHOWCASE_CONSOLE_FIXTURE_POLICIES: readonly HostAccessPolicy[] =
    [];
