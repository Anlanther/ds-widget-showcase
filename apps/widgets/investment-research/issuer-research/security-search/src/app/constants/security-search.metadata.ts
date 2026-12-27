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

export default SECURITY_SEARCH_WIDGET_METADATA;
