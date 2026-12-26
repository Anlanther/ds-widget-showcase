import type { DsTableColumn } from "@design-system/data";
import type { OrderStatus, OrderType } from "@order-service/order-service";

export const ORDER_BLOTTER_COLUMNS: readonly DsTableColumn[] = [
    { id: "reference", header: "Reference", width: "9rem" },
    { id: "instrument", header: "Instrument" },
    { id: "sideLabel", header: "Side" },
    { id: "typeLabel", header: "Type" },
    { id: "statusLabel", header: "Status" },
    { id: "quantity", header: "Quantity", align: "end" },
    { id: "filled", header: "Filled", align: "end" },
    { id: "limitPrice", header: "Limit / market", align: "end" },
];

export const ORDER_BLOTTER_STATUS_LABELS: Record<OrderStatus, string> = {
    open: "Open",
    partiallyFilled: "Partially filled",
    filled: "Filled",
    cancelled: "Cancelled",
    rejected: "Rejected",
};

export const ORDER_BLOTTER_STATUS_VARIANTS: Record<
    OrderStatus,
    "success" | "warning" | "info" | "danger" | "neutral"
> = {
    open: "info",
    partiallyFilled: "warning",
    filled: "success",
    cancelled: "neutral",
    rejected: "danger",
};

export const ORDER_BLOTTER_TYPE_LABELS: Record<OrderType, string> = {
    market: "Market",
    limit: "Limit",
    stop: "Stop",
};
