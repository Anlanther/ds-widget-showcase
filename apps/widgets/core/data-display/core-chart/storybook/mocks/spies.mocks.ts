import { fn } from "storybook/test";

export const coreChartHostAction = fn().mockName("core-chart.host.onAction");
export const coreChartFrameRetryAction = fn().mockName(
    "core-chart.frame.onRetry",
);
export const coreChartOrdersRequest = fn().mockName(
    "core-chart.orders.listOrders",
);
export const coreChartQuotesRequest = fn().mockName(
    "core-chart.instruments.listQuotes",
);
