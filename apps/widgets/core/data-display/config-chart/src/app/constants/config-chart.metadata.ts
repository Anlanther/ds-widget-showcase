import type { WidgetMetadata } from "@shared-state/shared-state";

export const CONFIG_CHART_WIDGET_METADATA: WidgetMetadata = {
    type: "config-chart",
    name: "Config Chart",
    description:
        "Configuration-driven Highcharts widget that renders endpoint-provided chart configurations.",
    category: "Data",
    tags: ["config-chart", "highcharts", "config", "charts"],
    icon: "chart",
    iconTone: "primary",
    defaultCols: 6,
    defaultRows: 6,
    publishes: [],
    subscribes: ["core.config-endpoint.v1"],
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

export default CONFIG_CHART_WIDGET_METADATA;
