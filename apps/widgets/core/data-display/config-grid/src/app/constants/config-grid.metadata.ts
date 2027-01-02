import type { WidgetMetadata } from "@shared-state/shared-state";

export const CONFIG_GRID_WIDGET_METADATA: WidgetMetadata = {
    type: "config-grid",
    name: "Config Grid",
    description:
        "Configuration-driven AG Grid that loads endpoint-provided column definitions, data, and grid features.",
    category: "Data",
    tags: ["config-grid", "ag-grid", "config", "data"],
    icon: "grid",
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

export default CONFIG_GRID_WIDGET_METADATA;
