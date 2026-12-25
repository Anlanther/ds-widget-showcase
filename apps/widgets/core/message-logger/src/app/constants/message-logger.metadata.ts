import type { WidgetMetadata } from "@shared-state/shared-state";

export const MESSAGE_LOGGER_WIDGET_METADATA: WidgetMetadata = {
    type: "message-logger",
    name: "Message Logger",
    description: "Logs all typed messages seen on the app channel.",
    category: "Messaging",
    tags: ["messaging", "pub-sub", "logger"],
    icon: "activity",
    iconTone: "success",
    defaultCols: 5,
    defaultRows: 5,
    publishes: [],
    subscribes: ["message.info", "message.warning", "message.alert"],
};

export default MESSAGE_LOGGER_WIDGET_METADATA;
