import type {
    DsRadioOption,
    DsSelectOption,
} from "@design-system/forms";
import type { ChartDemoMode } from "../models/chart-demo.model";
import {
    CHART_DEMO_ACTIVITY_SESSIONS,
    CHART_DEMO_ACTIVITY_SESSION_LABELS,
    CHART_DEMO_ORDER_SIDE_LABELS,
    CHART_DEMO_ORDER_SIDE_ORDER,
    CHART_DEMO_ORDER_STATUS_LABELS,
    CHART_DEMO_ORDER_STATUS_ORDER,
} from "./chart-demo.constants";

export type ChartReportModeFamily = "orders" | "quotes" | "activity";

const ORDER_MODES: ReadonlySet<ChartDemoMode> = new Set([
    "line",
    "bar",
    "pie",
    "donut",
    "gauge",
]);

const QUOTE_MODES: ReadonlySet<ChartDemoMode> = new Set([
    "column",
    "bubble",
    "scatter",
]);

export function chartReportModeFamily(mode: ChartDemoMode): ChartReportModeFamily {
    if (ORDER_MODES.has(mode)) {
        return "orders";
    }
    if (QUOTE_MODES.has(mode)) {
        return "quotes";
    }
    return "activity";
}

export const CHART_REPORT_FORMAT_OPTIONS: readonly DsRadioOption[] = [
    { value: "pdf", label: "PDF", description: "Formatted report document." },
    { value: "png", label: "PNG", description: "Image snapshot of the chart." },
    { value: "csv", label: "CSV", description: "Tabular data export." },
];

export const CHART_REPORT_ORIENTATION_OPTIONS: readonly DsSelectOption[] = [
    { value: "portrait", label: "Portrait" },
    { value: "landscape", label: "Landscape" },
];

export const CHART_REPORT_RESOLUTION_OPTIONS: readonly DsSelectOption[] = [
    { value: "1x", label: "Standard (1x)" },
    { value: "2x", label: "High resolution (2x)" },
];

export const CHART_REPORT_DELIMITER_OPTIONS: readonly DsSelectOption[] = [
    { value: ",", label: "Comma" },
    { value: ";", label: "Semicolon" },
];

export const CHART_REPORT_FREQUENCY_OPTIONS: readonly DsRadioOption[] = [
    { value: "once", label: "Once", description: "Deliver the report once." },
    {
        value: "daily",
        label: "Daily",
        description: "Deliver the report every day.",
    },
    {
        value: "weekly",
        label: "Weekly",
        description: "Deliver the report on selected weekdays.",
    },
    {
        value: "monthly",
        label: "Monthly",
        description: "Deliver the report on a day of each month.",
    },
];

export const CHART_REPORT_WEEKDAY_OPTIONS: readonly DsSelectOption[] = [
    { value: "mon", label: "Monday" },
    { value: "tue", label: "Tuesday" },
    { value: "wed", label: "Wednesday" },
    { value: "thu", label: "Thursday" },
    { value: "fri", label: "Friday" },
    { value: "sat", label: "Saturday" },
    { value: "sun", label: "Sunday" },
];

export const CHART_REPORT_STATUS_OPTIONS: readonly DsSelectOption[] =
    CHART_DEMO_ORDER_STATUS_ORDER.map((status) => ({
        value: status,
        label: CHART_DEMO_ORDER_STATUS_LABELS[status],
    }));

export const CHART_REPORT_SIDE_OPTIONS: readonly DsSelectOption[] =
    CHART_DEMO_ORDER_SIDE_ORDER.map((side) => ({
        value: side,
        label: CHART_DEMO_ORDER_SIDE_LABELS[side],
    }));

export const CHART_REPORT_SESSION_OPTIONS: readonly DsSelectOption[] =
    CHART_DEMO_ACTIVITY_SESSIONS.map((session) => ({
        value: session,
        label: CHART_DEMO_ACTIVITY_SESSION_LABELS[session],
    }));

export const CHART_REPORT_CHAT_CHANNEL_OPTIONS: readonly DsSelectOption[] = [
    { value: "#trading-desk", label: "#trading-desk" },
    { value: "#treasury", label: "#treasury" },
    { value: "#alerts", label: "#alerts" },
];

export const CHART_REPORT_GAUGE_TARGET_DEFAULT = 80;

export function chartReportFormatLabel(value: string): string {
    return (
        CHART_REPORT_FORMAT_OPTIONS.find((option) => option.value === value)
            ?.label ?? value
    );
}

export function chartReportFrequencyLabel(value: string): string {
    return (
        CHART_REPORT_FREQUENCY_OPTIONS.find(
            (option) => option.value === value,
        )?.label ?? value
    );
}
