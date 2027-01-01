import type { OrderStatus } from "@core-demo-service/core-demo-service";
import type { CoreChartMode, CoreChartState } from "../models/core-chart.model";

export const CORE_CHART_MODES: readonly CoreChartMode[] = [
    "order-flow",
    "quote-volume",
    "order-mix",
];

export const CORE_CHART_MODE_LABELS: Readonly<Record<CoreChartMode, string>> = {
    "order-flow": "Order flow",
    "quote-volume": "Quote volume",
    "order-mix": "Order mix",
};

export const CORE_CHART_CHART_IDS: Readonly<Record<CoreChartMode, string>> = {
    "order-flow": "orders-flow",
    "quote-volume": "quote-volume",
    "order-mix": "order-mix",
};

export const CORE_CHART_ORDER_STATUS_ORDER: readonly OrderStatus[] = [
    "open",
    "partiallyFilled",
    "filled",
    "cancelled",
    "rejected",
];

export const CORE_CHART_ORDER_STATUS_LABELS: Readonly<
    Record<OrderStatus, string>
> = {
    open: "Open",
    partiallyFilled: "Partially filled",
    filled: "Filled",
    cancelled: "Cancelled",
    rejected: "Rejected",
};

export const CORE_CHART_DEFAULT_STATE: CoreChartState = {
    mode: "order-flow",
};

export const CORE_CHART_STATE_SCHEMA_VERSION = 1;

export const CORE_CHART_STATE_KEY = "state";
