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
};

export default CORE_CHAT_WIDGET_METADATA;
