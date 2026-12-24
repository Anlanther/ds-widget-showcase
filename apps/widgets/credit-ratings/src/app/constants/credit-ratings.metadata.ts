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
};

export default CREDIT_RATINGS_WIDGET_METADATA;
