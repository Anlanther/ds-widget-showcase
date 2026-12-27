import type { WidgetMetadata } from "@shared-state/shared-state";

export const ORDER_BLOTTER_WIDGET_METADATA: WidgetMetadata = {
    type: "order-blotter",
    name: "Order Blotter",
    description:
        "Reviews mock orders, execution status and fill progress for a trading desk.",
    category: "Trading",
    tags: ["orders", "execution", "blotter", "trading"],
    icon: "activity",
    iconTone: "primary",
    defaultCols: 12,
    defaultRows: 6,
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

export default ORDER_BLOTTER_WIDGET_METADATA;
