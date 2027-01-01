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
    publishes: ["core.demo.v1"],
    subscribes: [],
    hostContractRange: "^2.0.0",
    requiredSingletons: {
        "@angular/core": "~22.3.0",
        rxjs: "~7.8.0",
        tslib: "^2.3.0",
        "@interop/interop": "^0.0.0",
        "@shared-state/shared-state": "^0.0.0",
    },
    stateSchemaVersion: 1,
    frame: {
        hideHeader: false,
        transparentBackground: false,
    },
};

export default CORE_CHART_WIDGET_METADATA;
