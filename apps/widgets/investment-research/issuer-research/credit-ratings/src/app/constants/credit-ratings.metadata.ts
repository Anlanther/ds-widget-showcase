import type { WidgetMetadata } from "@shared-state/shared-state";

export const CREDIT_RATINGS_WIDGET_METADATA: WidgetMetadata = {
    type: "credit-ratings",
    name: "Credit Ratings",
    description:
        "Resolves credit ratings for the selected research instrument.",
    category: "Research",
    tags: ["research", "credit", "ratings"],
    icon: "target",
    iconTone: "primary",
    defaultCols: 4,
    defaultRows: 4,
    publishes: [],
    subscribes: ["research.instrument-selected.v1"],
    hostContractRange: "^1.0.0",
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

export default CREDIT_RATINGS_WIDGET_METADATA;
