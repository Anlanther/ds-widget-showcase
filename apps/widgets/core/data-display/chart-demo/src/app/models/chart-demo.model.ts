import type { InstrumentQuote } from "@instrument-service/instrument-service";
import type { Order } from "@core-demo-service/core-demo-service";

export type ChartDemoMode = "order-flow" | "quote-volume" | "order-mix";

export interface ChartDemoState {
    readonly mode: ChartDemoMode;
}

export interface ChartDemoData {
    readonly orders: readonly Order[];
    readonly quotes: readonly InstrumentQuote[];
}

export interface ChartDemoPointSelection {
    readonly seriesName: string;
    readonly pointName: string;
    readonly value: number;
}
