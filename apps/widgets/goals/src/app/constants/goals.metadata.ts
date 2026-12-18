import type { WidgetMetadata } from "@shared-state/shared-state";

export const GOALS_WIDGET_METADATA: WidgetMetadata = {
    type: "goals",
    name: "Goals",
    description: "Progress against objectives and targets.",
    category: "Planning",
    tags: ["goals", "planning", "targets"],
    icon: "target",
    iconTone: "success",
    defaultCols: 4,
    defaultRows: 4,
};

export default GOALS_WIDGET_METADATA;
