import type { WidgetMetadata } from "@shared-state/shared-state";

export const RECEIVE_MESSAGE_WIDGET_METADATA: WidgetMetadata = {
    type: "receive-message",
    name: "Receive Message",
    description:
        "Subscribes to selected message types and shows received messages.",
    category: "Messaging",
    tags: ["messaging", "pub-sub", "receive"],
    icon: "inbox",
    iconTone: "info",
    defaultCols: 4,
    defaultRows: 5,
    publishes: [],
    subscribes: ["message.info", "message.warning", "message.alert"],
};

export default RECEIVE_MESSAGE_WIDGET_METADATA;
