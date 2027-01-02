import type { OrderStatus, OrderSide } from "./core-demo-service.types";
import type {
    OrderActivitySession,
    OrderActivityWeekday,
} from "./core-demo-service.types";

export type ChartReportChartMode =
    | "line"
    | "column"
    | "bar"
    | "pie"
    | "donut"
    | "gauge"
    | "bubble"
    | "scatter"
    | "heatmap";

export type ChartReportFormat = "pdf" | "png" | "csv";

export type ChartReportFrequency = "once" | "daily" | "weekly" | "monthly";

export type ChartReportChannel = "email" | "chat" | "webhook";

export type ChartReportWeekday =
    | "mon"
    | "tue"
    | "wed"
    | "thu"
    | "fri"
    | "sat"
    | "sun";

export interface ChartReportRecipient {
    readonly id: string;
    readonly name: string;
    readonly email: string;
    readonly team: string;
}

export interface ChartReportOptions {
    readonly orientation?: "portrait" | "landscape";
    readonly resolution?: "1x" | "2x";
    readonly delimiter?: "," | ";";
    readonly includeDataTable?: boolean;
}

export interface ChartReportScope {
    readonly dateFrom?: string;
    readonly dateTo?: string;
    readonly statuses?: readonly OrderStatus[];
    readonly sides?: readonly OrderSide[];
    readonly symbols?: readonly string[];
    readonly weekdays?: readonly OrderActivityWeekday[];
    readonly sessions?: readonly OrderActivitySession[];
    readonly minVolume?: number;
    readonly gaugeTarget?: number;
}

export interface ChartReportDelivery {
    readonly recipientIds: readonly string[];
    readonly channels: readonly ChartReportChannel[];
    readonly webhookUrl?: string;
    readonly chatChannel?: string;
}

export interface ChartReportSchedule {
    readonly frequency: ChartReportFrequency;
    readonly startDate: string;
    readonly time: string;
    readonly weekdays?: readonly ChartReportWeekday[];
    readonly dayOfMonth?: number;
    readonly endDate?: string;
}

export interface ChartReportRequest {
    readonly name: string;
    readonly chartMode: ChartReportChartMode;
    readonly format: ChartReportFormat;
    readonly options: ChartReportOptions;
    readonly scope: ChartReportScope;
    readonly delivery: ChartReportDelivery;
    readonly schedule: ChartReportSchedule;
    readonly context?: Readonly<Record<string, string>>;
}

export interface ChartReportRecord extends ChartReportRequest {
    readonly id: string;
    readonly createdAt: string;
    readonly nextRunAt: string;
}

export interface SaveChartReportOptions {
    readonly simulateFailure?: boolean;
}
