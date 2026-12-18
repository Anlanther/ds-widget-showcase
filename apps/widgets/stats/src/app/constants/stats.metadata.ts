import type { WidgetMetadata } from "@shared-state/shared-state";

export const STATS_WIDGET_METADATA: WidgetMetadata = {
    type: "metrics",
    name: "Metrics",
    description: "Headline numbers and trends for the workspace.",
    category: "Insights",
    tags: ["metrics", "analytics", "live"],
    icon: "activity",
    iconTone: "primary",
    defaultCols: 4,
    defaultRows: 4,
};

export default STATS_WIDGET_METADATA;
