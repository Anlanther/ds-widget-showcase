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
    subscribes: [
        "message.info",
        "message.warning",
        "message.alert",
        "core.demo.v1",
        "core.config-endpoint.v1",
    ],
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

export default MESSAGE_LOGGER_WIDGET_METADATA;
