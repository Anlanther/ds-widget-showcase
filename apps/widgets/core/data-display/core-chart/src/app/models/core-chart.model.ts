import type { InstrumentQuote } from "@instrument-service/instrument-service";
import type { Order } from "@core-demo-service/core-demo-service";

export type CoreChartMode = "order-flow" | "quote-volume" | "order-mix";

export interface CoreChartState {
    readonly mode: CoreChartMode;
}

export interface CoreChartData {
    readonly orders: readonly Order[];
    readonly quotes: readonly InstrumentQuote[];
}

export interface CoreChartPointSelection {
    readonly seriesName: string;
    readonly pointName: string;
    readonly value: number;
}
