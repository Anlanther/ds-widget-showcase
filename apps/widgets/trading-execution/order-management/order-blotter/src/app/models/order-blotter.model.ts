import type { OrderStatus } from "@order-service/order-service";

export interface OrderBlotterSummary {
    readonly total: number;
    readonly open: number;
    readonly partiallyFilled: number;
    readonly filled: number;
    readonly cancelled: number;
    readonly rejected: number;
}

export interface OrderBlotterRow extends Readonly<Record<string, unknown>> {
    readonly id: string;
    readonly reference: string;
    readonly instrument: string;
    readonly sideLabel: string;
    readonly sideVariant: "success" | "danger";
    readonly typeLabel: string;
    readonly status: OrderStatus;
    readonly statusLabel: string;
    readonly statusVariant:
        "success" | "warning" | "info" | "danger" | "neutral";
    readonly quantity: string;
    readonly filled: string;
    readonly limitPrice: string;
}
