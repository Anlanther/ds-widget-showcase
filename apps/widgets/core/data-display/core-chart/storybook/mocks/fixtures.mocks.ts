import {
    createMockDemoOrders,
    type Order,
} from "@core-demo-service/core-demo-service";
import {
    createMockQuotes,
    type InstrumentQuote,
} from "@instrument-service/instrument-service";

export const CORE_CHART_DIALOG_CONTEXT: Readonly<Record<string, string>> = {
    orderId: "ord-1001",
    reference: "ORD-2026-1001",
    instrumentId: "inst-eq-acme",
    symbol: "ACME",
};

export const CORE_CHART_FIXTURE_ORDERS: readonly Order[] =
    createMockDemoOrders();

export const CORE_CHART_FIXTURE_QUOTES: readonly InstrumentQuote[] =
    createMockQuotes();
