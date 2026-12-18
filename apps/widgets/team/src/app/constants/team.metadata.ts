import type { WidgetMetadata } from "@shared-state/shared-state";

export const TEAM_WIDGET_METADATA: WidgetMetadata = {
    type: "team",
    name: "Team",
    description: "People, roles, and availability.",
    category: "Collaboration",
    tags: ["people", "team", "collaboration"],
    icon: "users",
    iconTone: "info",
    defaultCols: 4,
    defaultRows: 4,
};

export default TEAM_WIDGET_METADATA;
