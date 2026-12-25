import type { WidgetMetadata } from "@shared-state/shared-state";

export const CORE_FILTER_METADATA: WidgetMetadata = {
    type: "core-filter",
    name: "Core Filter",
    description:
        "Composes country, date, industry, company, and rating filters in a collapsible form.",
    category: "Forms",
    tags: ["filters", "form", "query"],
    icon: "sliders",
    iconTone: "primary",
    defaultCols: 4,
    defaultRows: 5,
    publishes: ["message.info"],
    subscribes: [],
};

export default CORE_FILTER_METADATA;
