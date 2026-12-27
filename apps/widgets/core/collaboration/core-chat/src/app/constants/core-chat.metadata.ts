import type { WidgetMetadata } from "@shared-state/shared-state";

export const CORE_CHAT_WIDGET_METADATA: WidgetMetadata = {
    type: "core-chat",
    name: "Core Chat",
    description: "Streams a conversation with a local mock assistant.",
    category: "Assistant",
    tags: ["core-chat", "ai", "chat", "streaming"],
    icon: "sparkles",
    iconTone: "primary",
    defaultCols: 8,
    defaultRows: 10,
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

export default CORE_CHAT_WIDGET_METADATA;
