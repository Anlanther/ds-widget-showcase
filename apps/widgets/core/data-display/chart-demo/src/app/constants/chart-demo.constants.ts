import type {
    OrderActivitySession,
    OrderActivityWeekday,
    OrderSide,
    OrderStatus,
} from "@core-demo-service/core-demo-service";
import type { WkChartModule } from "@widget-kit/chart";
import type { ChartDemoMode, ChartDemoState } from "../models/chart-demo.model";

export const CHART_DEMO_MODES: readonly ChartDemoMode[] = [
    "line",
    "column",
    "bar",
    "pie",
    "donut",
    "gauge",
    "bubble",
    "scatter",
    "heatmap",
];

export const CHART_DEMO_MODE_LABELS: Readonly<Record<ChartDemoMode, string>> = {
    line: "Line",
    column: "Column",
    bar: "Bar",
    pie: "Pie",
    donut: "Donut",
    gauge: "Gauge",
    bubble: "Bubble",
    scatter: "Scatter",
    heatmap: "Heatmap",
};

export const CHART_DEMO_CHART_IDS: Readonly<Record<ChartDemoMode, string>> = {
    line: "line",
    column: "column",
    bar: "bar",
    pie: "pie",
    donut: "donut",
    gauge: "gauge",
    bubble: "bubble",
    scatter: "scatter",
    heatmap: "heatmap",
};

export const CHART_DEMO_MODE_MODULES: Readonly<
    Record<ChartDemoMode, readonly WkChartModule[]>
> = {
    line: [],
    column: [],
    bar: [],
    pie: [],
    donut: [],
    gauge: ["more"],
    bubble: ["more"],
    scatter: [],
    heatmap: ["heatmap"],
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

export const CHART_DEMO_ORDER_SIDE_ORDER: readonly OrderSide[] = [
    "buy",
    "sell",
];

export const CHART_DEMO_ORDER_SIDE_LABELS: Readonly<Record<OrderSide, string>> = {
    buy: "Buy",
    sell: "Sell",
};

export const CHART_DEMO_ACTIVITY_WEEKDAYS: readonly OrderActivityWeekday[] = [
    "mon",
    "tue",
    "wed",
    "thu",
    "fri",
];

export const CHART_DEMO_ACTIVITY_WEEKDAY_LABELS: Readonly<
    Record<OrderActivityWeekday, string>
> = {
    mon: "Mon",
    tue: "Tue",
    wed: "Wed",
    thu: "Thu",
    fri: "Fri",
};

export const CHART_DEMO_ACTIVITY_SESSIONS: readonly OrderActivitySession[] = [
    "preOpen",
    "morning",
    "afternoon",
    "close",
];

export const CHART_DEMO_ACTIVITY_SESSION_LABELS: Readonly<
    Record<OrderActivitySession, string>
> = {
    preOpen: "Pre-open",
    morning: "Morning",
    afternoon: "Afternoon",
    close: "Close",
};

export const CHART_DEMO_DEFAULT_STATE: ChartDemoState = {
    mode: "line",
};

export const CHART_DEMO_STATE_SCHEMA_VERSION = 2;

export const CHART_DEMO_STATE_KEY = "state";
