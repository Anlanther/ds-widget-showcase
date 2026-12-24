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
};

export default PORTFOLIO_EXPOSURE_WIDGET_METADATA;
