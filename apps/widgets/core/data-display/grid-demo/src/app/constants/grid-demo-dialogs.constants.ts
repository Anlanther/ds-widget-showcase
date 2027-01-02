import type {
    OrderSide,
    OrderStatus,
    OrderType,
} from "@core-demo-service/core-demo-service";
import type {
    DsRadioOption,
    DsSelectOption,
} from "@design-system/forms";
import {
    GRID_DEMO_SIDE_OPTIONS,
    GRID_DEMO_STATUS_OPTIONS,
} from "./grid-demo.constants";

export const GRID_DEMO_SIDE_SELECT_OPTIONS: readonly DsSelectOption[] =
    GRID_DEMO_SIDE_OPTIONS.map((option) => ({
        value: String(option.value),
        label: option.label,
    }));

export const GRID_DEMO_STATUS_SELECT_OPTIONS: readonly DsSelectOption[] =
    GRID_DEMO_STATUS_OPTIONS.map((option) => ({
        value: String(option.value),
        label: option.label,
    }));

export const GRID_DEMO_TYPE_SELECT_OPTIONS: readonly DsSelectOption[] = [
    { value: "market", label: "Market" },
    { value: "limit", label: "Limit" },
    { value: "stop", label: "Stop" },
];

export const GRID_DEMO_STATUS_LABELS: Readonly<Record<string, string>> = {
    open: "Open",
    partiallyFilled: "Partially filled",
    filled: "Filled",
    cancelled: "Cancelled",
    rejected: "Rejected",
};

export const GRID_DEMO_SIDE_LABELS: Readonly<Record<string, string>> = {
    buy: "Buy",
    sell: "Sell",
};

export const GRID_DEMO_TYPE_LABELS: Readonly<Record<string, string>> = {
    market: "Market",
    limit: "Limit",
    stop: "Stop",
};

export const GRID_DEMO_EXECUTION_MODE_OPTIONS: readonly DsRadioOption[] = [
    {
        value: "immediate",
        label: "Immediate",
        description: "Execute the order as soon as it is saved.",
    },
    {
        value: "scheduled",
        label: "Scheduled",
        description: "Execute once at a specific date and time.",
    },
    {
        value: "recurring",
        label: "Recurring",
        description: "Repeat the order on a schedule within an active period.",
    },
];

export const GRID_DEMO_FREQUENCY_OPTIONS: readonly DsSelectOption[] = [
    { value: "daily", label: "Daily" },
    { value: "weekly", label: "Weekly" },
    { value: "monthly", label: "Monthly" },
];

export const GRID_DEMO_APPROVAL_QUANTITY = 1;

export const GRID_DEMO_RISK_THRESHOLD_MIN = 0;
export const GRID_DEMO_RISK_THRESHOLD_MAX = 100;
export const GRID_DEMO_RISK_THRESHOLD_STEP = 5;
export const GRID_DEMO_RISK_THRESHOLD_DEFAULT = 50;

export const GRID_DEMO_TREE_MAX_HEIGHT = "220px";

export function gridDemoStatusLabel(value: string): string {
    return GRID_DEMO_STATUS_LABELS[value] ?? value;
}

export function gridDemoSideLabel(value: string): string {
    return GRID_DEMO_SIDE_LABELS[value] ?? value;
}

export function gridDemoTypeLabel(value: string): string {
    return GRID_DEMO_TYPE_LABELS[value] ?? value;
}

export function isOrderStatus(value: string): value is OrderStatus {
    return GRID_DEMO_STATUS_SELECT_OPTIONS.some(
        (option) => option.value === value,
    );
}

export function isOrderSide(value: string): value is OrderSide {
    return value === "buy" || value === "sell";
}

export function isOrderType(value: string): value is OrderType {
    return value === "market" || value === "limit" || value === "stop";
}
