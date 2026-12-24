import type { WidgetMetadata } from "@shared-state/shared-state";

export const CORE_CHART_WIDGET_METADATA: WidgetMetadata = {
    type: "core-chart",
    name: "Core Chart",
    description:
        "Highcharts demo with shared design-system theming, chart rules, and persisted chart state.",
    category: "Data",
    tags: ["core-chart", "highcharts", "charts", "data"],
    icon: "chart",
    iconTone: "primary",
    defaultCols: 4,
    defaultRows: 5,
    publishes: ["message.info"],
    subscribes: [],
};

export default CORE_CHART_WIDGET_METADATA;
