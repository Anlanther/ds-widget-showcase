import {
    CORE_DEMO_CONFIG_GRID_ENDPOINT,
    type CoreDemoGridConfig,
} from "@core-demo-service/core-demo-service";
import {
    InteropMessageType,
    type InteropMessageEnvelope,
} from "@interop/interop";

export const CONFIG_GRID_ENDPOINT_MESSAGE: InteropMessageEnvelope = {
    type: InteropMessageType.ConfigEndpoint,
    payload: { url: CORE_DEMO_CONFIG_GRID_ENDPOINT },
    sender: {
        appId: "core-dashboard",
        workspaceId: "config-demos",
        widgetId: "core-filter-1",
    },
    sentAt: 1765900740000,
};

export const CONFIG_GRID_FIXTURE: CoreDemoGridConfig = {
    id: "orders-blotter",
    name: "Orders blotter",
    description: "Compact orders table for story filtering and pagination.",
    columnDefs: [
        {
            id: "reference",
            field: "reference",
            headerName: "Reference",
            kind: "text",
            filter: "text",
            sortable: true,
            width: 140,
        },
        {
            id: "instrument",
            field: "instrument",
            headerName: "Instrument",
            kind: "text",
            filter: "text",
            sortable: true,
            flex: 1,
        },
        {
            id: "quantity",
            field: "quantity",
            headerName: "Quantity",
            kind: "number",
            filter: "number",
            sortable: true,
            width: 110,
        },
        {
            id: "price",
            field: "price",
            headerName: "Price",
            kind: "currency",
            currency: "USD",
            filter: "number",
            sortable: true,
            width: 120,
        },
    ],
    rowData: [
        {
            reference: "ORD-1001",
            instrument: "ACME",
            quantity: 100,
            price: 128.5,
        },
        {
            reference: "ORD-1002",
            instrument: "GLOBEX",
            quantity: 40,
            price: 214.25,
        },
        {
            reference: "ORD-1003",
            instrument: "UMBRELLA",
            quantity: 250,
            price: 56.75,
        },
    ],
    gridOptions: {
        pagination: true,
        paginationPageSize: 10,
        animateRows: false,
    },
};
