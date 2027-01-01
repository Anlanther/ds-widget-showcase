import type { InstrumentQuote } from "@instrument-service/instrument-service";
import type {
    Order,
    OrderActivityCell,
} from "@core-demo-service/core-demo-service";

export type ChartDemoMode =
    | "line"
    | "column"
    | "bar"
    | "pie"
    | "donut"
    | "gauge"
    | "bubble"
    | "scatter"
    | "heatmap";

export interface ChartDemoState {
    readonly mode: ChartDemoMode;
}

export interface ChartDemoData {
    readonly orders: readonly Order[];
    readonly quotes: readonly InstrumentQuote[];
    readonly activity: readonly OrderActivityCell[];
}

export interface ChartDemoPointSelection {
    readonly seriesName: string;
    readonly pointName: string;
    readonly value: number;
}

export interface BuildChartDemoOptionsOptions {
    readonly onPointSelect?: (selection: ChartDemoPointSelection) => void;
    readonly context?: Readonly<Record<string, string>>;
}
