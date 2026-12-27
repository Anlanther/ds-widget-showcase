import type { WidgetMetadata } from "@shared-state/shared-state";

export const SHOWCASE_CONSOLE_WIDGET_METADATA: WidgetMetadata = {
    type: "showcase-console",
    name: "Showcase Console",
    description:
        "Triggers showcase navigation, navigation lock, and notifications.",
    category: "Developer tools",
    tags: ["console", "navigation", "notifications", "demo"],
    icon: "code",
    iconTone: "primary",
    defaultCols: 4,
    defaultRows: 8,
    publishes: [],
    subscribes: [],
    hostContractRange: "^2.0.0",
    requiredSingletons: {
        "@angular/core": "~22.3.0",
        rxjs: "~7.8.0",
        tslib: "^2.3.0",
        "@interop/interop": "^0.0.0",
        "@shared-state/shared-state": "^0.0.0",
    },
    stateSchemaVersion: 1,
    frame: {
        hideHeader: false,
        transparentBackground: false,
    },
};

export default SHOWCASE_CONSOLE_WIDGET_METADATA;
