import {
    createMockChartReportRecipients,
    createMockDemoOrders,
    createMockOrderActivity,
    type ChartReportRecipient,
    type Order,
    type OrderActivityCell,
} from "@core-demo-service/core-demo-service";
import {
    createMockQuotes,
    type InstrumentQuote,
} from "@instrument-service/instrument-service";

export const CHART_DEMO_DIALOG_CONTEXT: Readonly<Record<string, string>> = {
    orderId: "ord-1001",
    reference: "ORD-2026-1001",
    instrumentId: "inst-eq-acme",
    symbol: "ACME",
};

export const CHART_DEMO_FIXTURE_ORDERS: readonly Order[] =
    createMockDemoOrders();

export const CHART_DEMO_FIXTURE_QUOTES: readonly InstrumentQuote[] =
    createMockQuotes();

export const CHART_DEMO_FIXTURE_ACTIVITY: readonly OrderActivityCell[] =
    createMockOrderActivity();

export const CHART_DEMO_FIXTURE_REPORT_RECIPIENTS: readonly ChartReportRecipient[] =
    createMockChartReportRecipients();
