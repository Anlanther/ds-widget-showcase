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
    publishes: ["message.info", "message.warning", "message.alert"],
    subscribes: [],
    hostContractRange: "^1.0.0",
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

export default SEND_MESSAGE_WIDGET_METADATA;
