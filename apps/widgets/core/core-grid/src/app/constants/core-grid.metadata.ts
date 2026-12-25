import type { WidgetMetadata } from "@shared-state/shared-state";

export const CORE_GRID_WIDGET_METADATA: WidgetMetadata = {
    type: "core-grid",
    name: "Core Grid",
    description:
        "AG Grid demo with shared column rules, server paging, editing, persisted state, and widget actions.",
    category: "Data",
    tags: ["core-grid", "ag-grid", "data", "editing"],
    icon: "grid",
    iconTone: "primary",
    defaultCols: 4,
    defaultRows: 5,
    publishes: ["message.info"],
    subscribes: [],
};

export default CORE_GRID_WIDGET_METADATA;
