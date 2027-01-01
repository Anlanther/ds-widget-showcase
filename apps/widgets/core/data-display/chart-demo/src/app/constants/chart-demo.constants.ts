import type { OrderStatus } from "@core-demo-service/core-demo-service";
import type { ChartDemoMode, ChartDemoState } from "../models/chart-demo.model";

export const CHART_DEMO_MODES: readonly ChartDemoMode[] = [
    "order-flow",
    "quote-volume",
    "order-mix",
];

export const CHART_DEMO_MODE_LABELS: Readonly<Record<ChartDemoMode, string>> = {
    "order-flow": "Order flow",
    "quote-volume": "Quote volume",
    "order-mix": "Order mix",
};

export const CHART_DEMO_CHART_IDS: Readonly<Record<ChartDemoMode, string>> = {
    "order-flow": "orders-flow",
    "quote-volume": "quote-volume",
    "order-mix": "order-mix",
};

export const CHART_DEMO_ORDER_STATUS_ORDER: readonly OrderStatus[] = [
    "open",
    "partiallyFilled",
    "filled",
    "cancelled",
    "rejected",
];

export const CHART_DEMO_ORDER_STATUS_LABELS: Readonly<
    Record<OrderStatus, string>
> = {
    open: "Open",
    partiallyFilled: "Partially filled",
    filled: "Filled",
    cancelled: "Cancelled",
    rejected: "Rejected",
};

export const CHART_DEMO_DEFAULT_STATE: ChartDemoState = {
    mode: "order-flow",
};

export const CHART_DEMO_STATE_SCHEMA_VERSION = 1;

export const CHART_DEMO_STATE_KEY = "state";
