import { DateService } from "@date-service/date-service";
import type { OrderStatus } from "@core-demo-service/core-demo-service";
import type { GridColumnOption, GridColumnSpec } from "@widget-kit/grid";
import type { Order } from "@core-demo-service/core-demo-service";

export const GRID_DEMO_EDITABLE_GRID_ID = "orders-editable";
export const GRID_DEMO_SERVER_GRID_ID = "orders-server";

export const GRID_DEMO_STEP_DIALOG_ACTION_IDS = {
    quickEdit: "order-quick-edit",
    configure: "order-configure",
    route: "order-route",
} as const;

export const GRID_DEMO_ORDER_STATUS_VALUES: readonly OrderStatus[] = [
    "open",
    "partiallyFilled",
    "filled",
    "cancelled",
    "rejected",
];

export const GRID_DEMO_STATUS_OPTIONS: readonly GridColumnOption<OrderStatus>[] =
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

export const GRID_DEMO_SIDE_OPTIONS: readonly GridColumnOption[] = [
    { value: "buy", label: "Buy", tone: "info" },
    { value: "sell", label: "Sell", tone: "warning" },
];

export const GRID_DEMO_ORDER_COLUMN_SPECS: readonly GridColumnSpec<Order>[] = [
    {
        id: "reference",
        header: "Reference",
        kinds: "text",
        width: 150,
        tooltip: (params) => {
            const order = params.data;
            if (!order) {
                return undefined;
            }
            const side = GRID_DEMO_SIDE_OPTIONS.find(
                (option) => option.value === order.side,
            );
            const status = GRID_DEMO_STATUS_OPTIONS.find(
                (option) => option.value === order.status,
            );
            return {
                title: order.reference,
                description: order.instrumentName,
                details: [
                    { label: "Symbol", value: order.instrumentSymbol },
                    {
                        label: "Side",
                        value: side?.label ?? order.side,
                        ...(side?.tone ? { tone: side.tone } : {}),
                    },
                    {
                        label: "Status",
                        value: status?.label ?? order.status,
                        ...(status?.tone ? { tone: status.tone } : {}),
                    },
                ],
            };
        },
    },
    {
        id: "instrumentSymbol",
        header: "Symbol",
        kinds: "text",
        width: 100,
        tooltip: (params) => {
            const order = params.data;
            if (!order) {
                return undefined;
            }
            return {
                title: order.instrumentSymbol,
                description: order.instrumentName,
                details: [
                    { label: "Reference", value: order.reference },
                    { label: "Quantity", value: String(order.quantity) },
                ],
            };
        },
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
        options: GRID_DEMO_SIDE_OPTIONS,
    },
    {
        id: "status",
        header: "Status",
        kinds: "status",
        width: 145,
        options: GRID_DEMO_STATUS_OPTIONS,
        editable: true,
        bulkEditable: true,
        editor: {
            kind: "select",
            validators: [
                { kind: "required" },
                { kind: "oneOf", value: GRID_DEMO_ORDER_STATUS_VALUES },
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
        tooltip: (params) => {
            const order = params.data;
            if (!order?.createdAt) {
                return undefined;
            }
            return {
                title: "Created",
                description: DateService.toLocaleString(order.createdAt, {
                    year: "numeric",
                    month: "numeric",
                    day: "numeric",
                    hour: "numeric",
                    minute: "numeric",
                    second: "numeric",
                }),
            };
        },
    },
    {
        id: "actions",
        header: "Actions",
        kinds: "actions",
        width: 145,
        action: { id: "broadcast", label: "Broadcast" },
    },
];

const GRID_DEMO_DIALOG_ACTION_COLUMNS: readonly GridColumnSpec<Order>[] = [
    {
        id: "quickEdit",
        header: "Quick edit",
        kinds: "actions",
        width: 120,
        minWidth: 120,
        action: {
            id: GRID_DEMO_STEP_DIALOG_ACTION_IDS.quickEdit,
            label: "Edit",
        },
    },
    {
        id: "configure",
        header: "Configure",
        kinds: "actions",
        width: 125,
        minWidth: 125,
        action: {
            id: GRID_DEMO_STEP_DIALOG_ACTION_IDS.configure,
            label: "Configure",
        },
    },
    {
        id: "route",
        header: "Route",
        kinds: "actions",
        width: 110,
        minWidth: 110,
        action: {
            id: GRID_DEMO_STEP_DIALOG_ACTION_IDS.route,
            label: "Route",
        },
    },
];

export const GRID_DEMO_EDITABLE_ORDER_COLUMN_SPECS: readonly GridColumnSpec<Order>[] =
    [
        ...GRID_DEMO_ORDER_COLUMN_SPECS.filter((spec) => spec.id !== "actions"),
        ...GRID_DEMO_DIALOG_ACTION_COLUMNS,
        ...GRID_DEMO_ORDER_COLUMN_SPECS.filter((spec) => spec.id === "actions"),
    ];

export const GRID_DEMO_COLUMN_IDS: ReadonlySet<string> = new Set(
    GRID_DEMO_EDITABLE_ORDER_COLUMN_SPECS.map((spec) => spec.id),
);

export const GRID_DEMO_ACTION_COLUMN_IDS: ReadonlySet<string> = new Set(
    GRID_DEMO_EDITABLE_ORDER_COLUMN_SPECS.filter(
        (spec) =>
            spec.kinds === "actions" ||
            (Array.isArray(spec.kinds) && spec.kinds.includes("actions")) ||
            spec.action !== undefined ||
            spec.actions !== undefined,
    ).map((spec) => spec.id),
);

export const GRID_DEMO_BULK_COLUMN_OPTIONS = [
    { value: "status", label: "Status" },
    { value: "quantity", label: "Quantity" },
];
