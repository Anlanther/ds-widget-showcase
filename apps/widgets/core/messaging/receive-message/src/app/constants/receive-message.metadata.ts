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

export default RECEIVE_MESSAGE_WIDGET_METADATA;
