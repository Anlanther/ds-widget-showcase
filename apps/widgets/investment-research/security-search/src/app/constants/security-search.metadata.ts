import type { WidgetMetadata } from "@shared-state/shared-state";

export const SECURITY_SEARCH_WIDGET_METADATA: WidgetMetadata = {
    type: "security-search",
    name: "Security Search",
    description:
        "Searches mock securities and publishes the selected instrument.",
    category: "Research",
    tags: ["research", "instruments", "search"],
    icon: "search",
    iconTone: "primary",
    defaultCols: 4,
    defaultRows: 4,
    publishes: ["research.instrument-selected.v1"],
    subscribes: [],
};

export default SECURITY_SEARCH_WIDGET_METADATA;
