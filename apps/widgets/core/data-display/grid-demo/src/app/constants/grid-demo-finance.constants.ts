import type { ColDef, GridOptions, Module } from "ag-grid-community";
import {
    CellApiModule,
    CellStyleModule,
    ClientSideRowModelApiModule,
    ClientSideRowModelModule,
    ColumnApiModule,
    CsvExportModule,
    DateFilterModule,
    EventApiModule,
    GridStateModule,
    LocaleModule,
    NumberFilterModule,
    RenderApiModule,
    RowApiModule,
    TextFilterModule,
    TooltipModule,
} from "ag-grid-community";
import {
    AggregationModule,
    CellSelectionModule,
    ClipboardModule,
    ColumnMenuModule,
    ContextMenuModule,
    ExcelExportModule,
    StatusBarModule,
} from "ag-grid-enterprise";
import type { FinancePosition } from "@core-demo-service/core-demo-service";
import {
    resolveGridColumns,
    WkIdentityCellRenderer,
    WkSparklineCellRenderer,
    type GridColumnSpec,
} from "@widget-kit/grid";
import { gridDemoDefaultColDef } from "./grid-demo.shared.constants";

export const GRID_DEMO_FINANCE_GRID_ID = "finance-positions";

export const GRID_DEMO_FINANCE_MODULES: readonly Module[] = [
    ClientSideRowModelModule,
    ClientSideRowModelApiModule,
    ColumnApiModule,
    RowApiModule,
    CellApiModule,
    CellStyleModule,
    EventApiModule,
    GridStateModule,
    LocaleModule,
    TextFilterModule,
    NumberFilterModule,
    DateFilterModule,
    TooltipModule,
    RenderApiModule,
    CsvExportModule,
    AggregationModule,
    CellSelectionModule,
    ClipboardModule,
    ColumnMenuModule,
    ContextMenuModule,
    ExcelExportModule,
    StatusBarModule,
];

export const GRID_DEMO_FINANCE_COLUMN_SPECS: readonly GridColumnSpec<FinancePosition>[] =
    [
        {
            id: "ticker",
            header: "Ticker",
            kinds: "text",
            width: 260,
            cellRenderer: WkIdentityCellRenderer,
            cellRendererParams: {
                primary: (params: { data?: FinancePosition }) =>
                    params.data?.ticker ?? "",
                secondary: (params: { data?: FinancePosition }) =>
                    params.data?.name ?? "",
                avatarName: (params: { data?: FinancePosition }) =>
                    params.data?.ticker ?? "",
            },
        },
        {
            id: "timeline",
            header: "Timeline",
            kinds: "text",
            width: 150,
            sortable: false,
            filter: false,
            valueFormatter: () => "",
            cellRenderer: WkSparklineCellRenderer,
            cellRendererParams: {
                kind: "bar",
                values: (params: { data?: FinancePosition }) =>
                    params.data?.timeline ?? [],
            },
        },
        {
            id: "instrument",
            header: "Instrument",
            kinds: "text",
            width: 110,
        },
        {
            id: "pnl",
            header: "P&L",
            kinds: "currency",
            currency: "USD",
            width: 140,
            enableValue: true,
            aggFunc: "sum",
            cellRenderer: "agAnimateShowChangeCellRenderer",
            valueGetter: (params) => {
                const data = params.data;
                return data
                    ? data.quantity * (data.price / data.purchasePrice)
                    : null;
            },
        },
        {
            id: "totalValue",
            header: "Total Value",
            kinds: "currency",
            currency: "USD",
            width: 160,
            enableValue: true,
            aggFunc: "sum",
            cellRenderer: "agAnimateShowChangeCellRenderer",
            valueGetter: (params) => {
                const data = params.data;
                return data ? data.quantity * data.price : null;
            },
        },
        {
            id: "quantity",
            header: "Quantity",
            kinds: "number",
            width: 110,
        },
        {
            id: "purchasePrice",
            header: "Price",
            kinds: "number",
            width: 110,
        },
    ];

export const GRID_DEMO_FINANCE_COLUMN_DEFS: ColDef<FinancePosition>[] =
    resolveGridColumns(GRID_DEMO_FINANCE_COLUMN_SPECS, {
        gridId: GRID_DEMO_FINANCE_GRID_ID,
    });

export const GRID_DEMO_FINANCE_COLUMN_IDS: ReadonlySet<string> = new Set(
    GRID_DEMO_FINANCE_COLUMN_SPECS.map((spec) => spec.id),
);

export const GRID_DEMO_FINANCE_DEFAULT_COL_DEF: ColDef<FinancePosition> = {
    ...gridDemoDefaultColDef<FinancePosition>(),
    flex: 1,
};

export const GRID_DEMO_FINANCE_GET_ROW_ID = (params: {
    readonly data: FinancePosition;
}): string => params.data.ticker;

export const GRID_DEMO_FINANCE_STATUS_BAR: NonNullable<
    GridOptions<FinancePosition>["statusBar"]
> = {
    statusPanels: [
        { statusPanel: "agTotalAndFilteredRowCountComponent" },
        { statusPanel: "agTotalRowCountComponent" },
        { statusPanel: "agFilteredRowCountComponent" },
        { statusPanel: "agSelectedRowCountComponent" },
        { statusPanel: "agAggregationComponent" },
    ],
};
