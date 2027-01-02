import { fn } from "storybook/test";

export const gridDemoHostAction = fn().mockName("grid-demo.host.onAction");
export const gridDemoFrameRetryAction = fn().mockName(
    "grid-demo.frame.onRetry",
);
export const gridDemoOrdersRequest = fn().mockName(
    "grid-demo.orders.listOrders",
);
export const gridDemoOrdersPageRequest = fn().mockName(
    "grid-demo.orders.listOrdersPage",
);
export const gridDemoSaveRequest = fn().mockName("grid-demo.orders.saveOrders");
