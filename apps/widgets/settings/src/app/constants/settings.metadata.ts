import type { WidgetMetadata } from "@shared-state/shared-state";

export const SETTINGS_WIDGET_METADATA: WidgetMetadata = {
    type: "settings",
    name: "Settings",
    description: "Toggles and preferences for the workspace.",
    category: "Configuration",
    tags: ["settings", "preferences", "configuration"],
    icon: "sliders",
    iconTone: "warning",
    defaultCols: 4,
    defaultRows: 4,
};

export default SETTINGS_WIDGET_METADATA;
