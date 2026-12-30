import type { WidgetMetadata } from "@shared-state/shared-state";

export const CORE_DOC_VIEWER_WIDGET_METADATA: WidgetMetadata = {
    type: "core-doc-viewer",
    name: "Core Doc Viewer",
    description: "Render cited PDF documents and websites in a host-owned dialog.",
    category: "Data",
    tags: ["core-doc-viewer", "document", "pdf", "viewer"],
    icon: "file",
    iconTone: "primary",
    defaultCols: 4,
    defaultRows: 4,
    publishes: [],
    subscribes: [],
    hostContractRange: "^2.0.0",
    requiredSingletons: {
        "@angular/core": "~22.3.0",
        "rxjs": "~7.8.0",
        "tslib": "^2.3.0",
        "@interop/interop": "^0.0.0",
        "@shared-state/shared-state": "^0.0.0",
    },
    stateSchemaVersion: 1,
    frame: {
        hideHeader: false,
        transparentBackground: false,
    },
};

export default CORE_DOC_VIEWER_WIDGET_METADATA;
