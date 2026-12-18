import type { WidgetMetadata } from "@shared-state/shared-state";

export const ACTIVITY_WIDGET_METADATA: WidgetMetadata = {
    type: "activity",
    name: "Activity",
    description: "Recent events and audit history.",
    category: "Insights",
    tags: ["activity", "audit", "events"],
    icon: "clock",
    iconTone: "info",
    defaultCols: 4,
    defaultRows: 4,
};

export default ACTIVITY_WIDGET_METADATA;
