import { fn } from "storybook/test";

export const chartDemoHostAction = fn().mockName("chart-demo.host.onAction");
export const chartDemoFrameRetryAction = fn().mockName(
    "chart-demo.frame.onRetry",
);
export const chartDemoOrdersRequest = fn().mockName(
    "chart-demo.orders.listOrders",
);
export const chartDemoQuotesRequest = fn().mockName(
    "chart-demo.instruments.listQuotes",
);
