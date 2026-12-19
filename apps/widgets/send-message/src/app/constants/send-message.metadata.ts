import type { WidgetMetadata } from "@shared-state/shared-state";

export const SEND_MESSAGE_WIDGET_METADATA: WidgetMetadata = {
    type: "send-message",
    name: "Send Message",
    description: "Broadcasts typed messages on the app channel.",
    category: "Messaging",
    tags: ["messaging", "pub-sub", "send"],
    icon: "mail",
    iconTone: "primary",
    defaultCols: 4,
    defaultRows: 5,
};

export default SEND_MESSAGE_WIDGET_METADATA;
