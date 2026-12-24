import type { WidgetMetadata } from "@shared-state/shared-state";

export const SHOWCASE_CONSOLE_WIDGET_METADATA: WidgetMetadata = {
    type: "showcase-console",
    name: "Showcase Console",
    description:
        "Triggers showcase navigation, navigation lock, and notifications.",
    category: "Developer tools",
    tags: ["console", "navigation", "notifications", "demo"],
    icon: "code",
    iconTone: "primary",
    defaultCols: 4,
    defaultRows: 8,
    publishes: [],
    subscribes: [],
};

export default SHOWCASE_CONSOLE_WIDGET_METADATA;
