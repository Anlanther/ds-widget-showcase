import type { WidgetMetadata } from "@shared-state/shared-state";

export const SHOWCASE_WIDGET_METADATA: WidgetMetadata = {
    type: "showcase",
    name: "Component showcase",
    description: "Sampler of design system primitives.",
    category: "Design system",
    tags: ["components", "design-system", "preview"],
    icon: "grid",
    iconTone: "primary",
    defaultCols: 4,
    defaultRows: 4,
};

export default SHOWCASE_WIDGET_METADATA;
