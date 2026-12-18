import type { WidgetMetadata } from "@shared-state/shared-state";

export const TOKEN_PREVIEW_WIDGET_METADATA: WidgetMetadata = {
    type: "tokens",
    name: "Token preview",
    description: "Active colors, typography, and elevation tokens.",
    category: "Design system",
    tags: ["tokens", "theming", "design-system"],
    icon: "palette",
    iconTone: "primary",
    defaultCols: 4,
    defaultRows: 4,
};

export default TOKEN_PREVIEW_WIDGET_METADATA;
