import type { WidgetMetadata } from "@shared-state/shared-state";

export const SURFACE_LAB_WIDGET_METADATA: WidgetMetadata = {
    type: "surfaces",
    name: "Surface lab",
    description: "Compose surface, radius, and elevation tokens.",
    category: "Design system",
    tags: ["surfaces", "tokens", "design-system"],
    icon: "layers",
    iconTone: "info",
    defaultCols: 4,
    defaultRows: 4,
};

export default SURFACE_LAB_WIDGET_METADATA;
