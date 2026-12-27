import type { WidgetMetadata } from "@shared-state/shared-state";

export const PORTFOLIO_EXPOSURE_WIDGET_METADATA: WidgetMetadata = {
    type: "portfolio-exposure",
    name: "Portfolio Exposure",
    description:
        "Shows mock portfolio exposure for the selected research instrument.",
    category: "Portfolio",
    tags: ["portfolio", "exposure", "research"],
    icon: "layers",
    iconTone: "primary",
    defaultCols: 4,
    defaultRows: 4,
    publishes: [],
    subscribes: ["research.instrument-selected.v1"],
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

export default PORTFOLIO_EXPOSURE_WIDGET_METADATA;
