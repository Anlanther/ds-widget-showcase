import { fn } from "storybook/test";

export const coreGridHostAction = fn().mockName("core-grid.host.onAction");
export const coreGridFrameRetryAction = fn().mockName(
    "core-grid.frame.onRetry",
);
export const coreGridOrdersRequest = fn().mockName(
    "core-grid.orders.listOrders",
);
export const coreGridOrdersPageRequest = fn().mockName(
    "core-grid.orders.listOrdersPage",
);
export const coreGridSaveRequest = fn().mockName("core-grid.orders.saveOrders");
