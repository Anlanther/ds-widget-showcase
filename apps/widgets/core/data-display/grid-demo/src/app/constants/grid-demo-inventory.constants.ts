import type { ColDef, Module } from "ag-grid-community";
import {
    CellApiModule,
    CellStyleModule,
    ClientSideRowModelApiModule,
    ClientSideRowModelModule,
    ColumnApiModule,
    EventApiModule,
    GridStateModule,
    LocaleModule,
    NumberEditorModule,
    NumberFilterModule,
    PaginationModule,
    PaginationPageNumbersModule,
    RenderApiModule,
    RowApiModule,
    TextEditorModule,
    TextFilterModule,
    TooltipModule,
} from "ag-grid-community";
import { MasterDetailModule, SetFilterModule } from "ag-grid-enterprise";
import type {
    InventoryAlbum,
    InventoryStatus,
} from "@core-demo-service/core-demo-service";
import {
    createDsGridTheme,
    resolveGridColumns,
    WkIdentityCellRenderer,
    type GridColumnOption,
    type GridColumnSpec,
} from "@widget-kit/grid";
import { GridDemoPriceCell } from "../components/grid-demo-price-cell/grid-demo-price-cell";
import { GridDemoStockCell } from "../components/grid-demo-stock-cell/grid-demo-stock-cell";
import { GridDemoInventoryDetailGrid } from "../components/grid-demo-inventory-grid/grid-demo-inventory-detail-grid";
import { gridDemoDefaultColDef } from "./grid-demo.shared.constants";

export const GRID_DEMO_INVENTORY_GRID_ID = "inventory-albums";

export const GRID_DEMO_INVENTORY_MODULES: readonly Module[] = [
    ClientSideRowModelModule,
    ClientSideRowModelApiModule,
    ColumnApiModule,
    RowApiModule,
    CellApiModule,
    CellStyleModule,
    EventApiModule,
    GridStateModule,
    LocaleModule,
    PaginationModule,
    PaginationPageNumbersModule,
    TextFilterModule,
    NumberFilterModule,
    TextEditorModule,
    NumberEditorModule,
    TooltipModule,
    RenderApiModule,
    MasterDetailModule,
    SetFilterModule,
];

export const GRID_DEMO_INVENTORY_STATUS_OPTIONS: readonly GridColumnOption<InventoryStatus>[] =
    [
        { value: "active", label: "Active", tone: "success" },
        { value: "paused", label: "On Hold", tone: "warning" },
        { value: "outOfStock", label: "Out of Stock", tone: "danger" },
    ];

export const GRID_DEMO_INVENTORY_STATUS_FILTER_OPTIONS = [
    { value: "all", label: "All", testId: "grid-demo-inventory-status-all" },
    {
        value: "active",
        label: "Active",
        testId: "grid-demo-inventory-status-active",
    },
    {
        value: "paused",
        label: "On Hold",
        testId: "grid-demo-inventory-status-paused",
    },
    {
        value: "outOfStock",
        label: "Out of Stock",
        testId: "grid-demo-inventory-status-out-of-stock",
    },
] as const;

export const GRID_DEMO_INVENTORY_COLUMN_SPECS: readonly GridColumnSpec<InventoryAlbum>[] =
    [
        {
            id: "product",
            header: "Album Name",
            kinds: "text",
            minWidth: 280,
            flex: 1.4,
            cellRenderer: "agGroupCellRenderer",
            cellRendererParams: {
                suppressCount: true,
                innerRenderer: WkIdentityCellRenderer,
                innerRendererParams: {
                    primary: (params: { data?: InventoryAlbum }) =>
                        params.data?.product ?? "",
                    secondary: (params: { data?: InventoryAlbum }) =>
                        params.data?.category ?? "",
                    avatarName: (params: { data?: InventoryAlbum }) =>
                        params.data?.product ?? "",
                },
            },
        },
        {
            id: "artist",
            header: "Artist",
            kinds: "text",
            width: 155,
        },
        {
            id: "year",
            header: "Year",
            kinds: "text",
            width: 95,
        },
        {
            id: "status",
            header: "Status",
            kinds: "status",
            width: 145,
            options: GRID_DEMO_INVENTORY_STATUS_OPTIONS,
            colDef: { filter: "agSetColumnFilter" },
        },
        {
            id: "inventory",
            field: "available",
            header: "Inventory",
            kinds: "number",
            width: 150,
            sortable: false,
            filter: false,
            cellRenderer: GridDemoStockCell,
        },
        {
            id: "incoming",
            header: "Incoming",
            kinds: "number",
            width: 120,
            editable: true,
            editor: {
                kind: "number",
                validators: [{ kind: "min", value: 0 }],
            },
        },
        {
            id: "price",
            header: "Price",
            kinds: "currency",
            currency: "GBP",
            width: 145,
            cellRenderer: GridDemoPriceCell,
        },
        {
            id: "sold",
            header: "Sold",
            kinds: "number",
            width: 95,
        },
        {
            id: "profit",
            header: "Est. Profit",
            kinds: "currency",
            currency: "GBP",
            width: 140,
            valueGetter: (params) => {
                const data = params.data;
                return data ? (data.price * data.sold) / 10 : null;
            },
        },
        {
            id: "actions",
            header: "Actions",
            kinds: "actions",
            width: 260,
            actions: [
                { id: "remove", label: "Remove", tone: "danger" },
                { id: "toggle-selling", label: "Hold selling" },
            ],
        },
    ];

export const GRID_DEMO_INVENTORY_COLUMN_DEFS: ColDef<InventoryAlbum>[] =
    resolveGridColumns(GRID_DEMO_INVENTORY_COLUMN_SPECS, {
        gridId: GRID_DEMO_INVENTORY_GRID_ID,
    });

export const GRID_DEMO_INVENTORY_COLUMN_IDS: ReadonlySet<string> = new Set(
    GRID_DEMO_INVENTORY_COLUMN_SPECS.map((spec) => spec.id),
);

export const GRID_DEMO_INVENTORY_DEFAULT_COL_DEF: ColDef<InventoryAlbum> =
    gridDemoDefaultColDef<InventoryAlbum>();

export const GRID_DEMO_INVENTORY_GET_ROW_ID = (params: {
    readonly data: InventoryAlbum;
}): string => params.data.id;

export const GRID_DEMO_INVENTORY_DETAIL_RENDERER = GridDemoInventoryDetailGrid;

export const GRID_DEMO_INVENTORY_GRID_THEME = createDsGridTheme({
    rowHeight: "calc(var(--ds-control-height) + var(--ds-space-5))",
});
