import type { WidgetMetadata } from "@shared-state/shared-state";

export const CORE_FILTER_METADATA: WidgetMetadata = {
    type: "core-filter",
    name: "Core Filter",
    description:
        "Composes country, date, industry, company, and rating filters in stacked or horizontal layouts.",
    category: "Forms",
    tags: ["filters", "form", "query"],
    icon: "sliders",
    iconTone: "primary",
    defaultCols: 4,
    defaultRows: 8,
    publishes: ["message.info", "core.config-endpoint.v1"],
    subscribes: [],
    hostContractRange: "^2.2.0",
    requiredSingletons: {
        "@angular/core": "~22.3.0",
        rxjs: "~7.8.0",
        tslib: "^2.3.0",
        "@interop/interop": "^0.0.0",
        "@shared-state/shared-state": "^0.0.0",
    },
    stateSchemaVersion: 3,
    features: [
        {
            key: "saveStates",
            label: "Saved filter snapshots",
            description:
                "Save, switch, update, and delete named filter snapshots.",
            actions: ["create", "read", "update", "delete"],
        },
    ],
    frame: {
        hideHeader: false,
        transparentBackground: false,
    },
};

export default CORE_FILTER_METADATA;
