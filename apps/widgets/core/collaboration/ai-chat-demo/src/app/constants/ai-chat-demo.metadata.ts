import type { WidgetMetadata } from "@shared-state/shared-state";

export const AI_CHAT_DEMO_WIDGET_METADATA: WidgetMetadata = {
    type: "ai-chat-demo",
    name: "AI Chat Demo",
    description: "Streams a conversation with a local mock assistant.",
    category: "Assistant",
    tags: ["ai-chat-demo", "ai", "chat", "streaming"],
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

export default AI_CHAT_DEMO_WIDGET_METADATA;
