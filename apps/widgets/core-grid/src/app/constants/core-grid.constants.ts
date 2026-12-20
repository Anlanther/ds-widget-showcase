import type { OrderStatus } from "@order-service/order-service";
import type { GridColumnOption, GridColumnSpec } from "@widget-kit/grid";
import type { Order } from "@order-service/order-service";

export const CORE_GRID_EDITABLE_GRID_ID = "orders-editable";
export const CORE_GRID_SERVER_GRID_ID = "orders-server";

export const CORE_GRID_ORDER_STATUS_VALUES: readonly OrderStatus[] = [
    "open",
    "partiallyFilled",
    "filled",
    "cancelled",
    "rejected",
];

export const CORE_GRID_STATUS_OPTIONS: readonly GridColumnOption<OrderStatus>[] =
    [
        { value: "open", label: "Open", tone: "info" },
        {
            value: "partiallyFilled",
            label: "Partially filled",
            tone: "warning",
        },
        { value: "filled", label: "Filled", tone: "success" },
        { value: "cancelled", label: "Cancelled", tone: "neutral" },
        { value: "rejected", label: "Rejected", tone: "danger" },
    ];

export const CORE_GRID_SIDE_OPTIONS: readonly GridColumnOption[] = [
    { value: "buy", label: "Buy", tone: "info" },
    { value: "sell", label: "Sell", tone: "warning" },
];

export const CORE_GRID_ORDER_COLUMN_SPECS: readonly GridColumnSpec<Order>[] = [
    {
        id: "reference",
        header: "Reference",
        kinds: "text",
        width: 150,
        tooltip: (params) =>
            params.data
                ? `${params.data.reference} · ${params.data.instrumentName}`
                : undefined,
    },
    {
        id: "instrumentSymbol",
        header: "Symbol",
        kinds: "text",
        width: 100,
        tooltip: (params) =>
            params.data
                ? `${params.data.instrumentSymbol} · ${params.data.instrumentName}`
                : undefined,
    },
    {
        id: "instrumentName",
        header: "Instrument",
        kinds: "text",
        flex: 1,
        minWidth: 170,
        tooltip: true,
    },
    {
        id: "side",
        header: "Side",
        kinds: "status",
        width: 90,
        options: CORE_GRID_SIDE_OPTIONS,
    },
    {
        id: "status",
        header: "Status",
        kinds: "status",
        width: 145,
        options: CORE_GRID_STATUS_OPTIONS,
        editable: true,
        bulkEditable: true,
        editor: {
            kind: "select",
            validators: [
                { kind: "required" },
                { kind: "oneOf", value: CORE_GRID_ORDER_STATUS_VALUES },
            ],
        },
    },
    {
        id: "quantity",
        header: "Quantity",
        kinds: "number",
        width: 115,
        editable: true,
        bulkEditable: true,
        editor: {
            kind: "number",
            validators: [
                { kind: "required" },
                { kind: "min", value: 1 },
                { kind: "max", value: 1_000_000 },
            ],
        },
    },
    {
        id: "limitPrice",
        header: "Limit",
        kinds: "currency",
        currency: "USD",
        width: 120,
        editable: true,
        editor: {
            kind: "number",
            validators: [{ kind: "min", value: 0 }],
        },
    },
    {
        id: "createdAt",
        header: "Created",
        kinds: "datetime",
        width: 175,
        tooltip: (params) =>
            params.data?.createdAt
                ? `Created ${params.data.createdAt}`
                : undefined,
    },
    {
        id: "actions",
        header: "Actions",
        kinds: "actions",
        width: 145,
        action: { id: "broadcast", label: "Broadcast" },
    },
];

export const CORE_GRID_COLUMN_IDS: ReadonlySet<string> = new Set(
    CORE_GRID_ORDER_COLUMN_SPECS.map((spec) => spec.id),
);

export const CORE_GRID_BULK_COLUMN_OPTIONS = [
    { value: "status", label: "Status" },
    { value: "quantity", label: "Quantity" },
];
