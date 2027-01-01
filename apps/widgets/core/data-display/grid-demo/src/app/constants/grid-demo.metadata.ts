import type { WidgetMetadata } from "@shared-state/shared-state";

export const GRID_DEMO_WIDGET_METADATA: WidgetMetadata = {
    type: "grid-demo",
    name: "Grid Demo",
    description:
        "AG Grid demo with shared column rules, server paging, editing, persisted state, and widget actions.",
    category: "Data",
    tags: ["grid-demo", "ag-grid", "data", "editing"],
    icon: "grid",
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

export default GRID_DEMO_WIDGET_METADATA;
