import type { WidgetMetadata } from "@shared-state/shared-state";

export const CONTROLS_WIDGET_METADATA: WidgetMetadata = {
    type: "controls",
    name: "Form controls",
    description: "Interactive form controls styled by tokens.",
    category: "Configuration",
    tags: ["controls", "forms", "notifications"],
    icon: "bell",
    iconTone: "info",
    defaultCols: 4,
    defaultRows: 4,
};

export default CONTROLS_WIDGET_METADATA;
