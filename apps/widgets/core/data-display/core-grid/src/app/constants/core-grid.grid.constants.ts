import type { ColDef, Module, OverlaySelectorFunc } from "ag-grid-community";
import {
    CellApiModule,
    CellStyleModule,
    ClientSideRowModelApiModule,
    ClientSideRowModelModule,
    ColumnApiModule,
    DateFilterModule,
    EventApiModule,
    GridStateModule,
    InfiniteRowModelModule,
    LocaleModule,
    NumberEditorModule,
    NumberFilterModule,
    PaginationModule,
    PaginationPageNumbersModule,
    RenderApiModule,
    RowApiModule,
    SelectEditorModule,
    TextFilterModule,
    TooltipModule,
} from "ag-grid-community";
import type { Order } from "@core-demo-service/core-demo-service";
import {
    WkGridLoadingOverlay,
    WkGridNoMatchingRowsOverlay,
    WkGridNoRowsOverlay,
    WkGridTooltip,
    resolveGridColumns,
    type GridColumnSpec,
} from "@widget-kit/grid";
import {
    CORE_GRID_ORDER_COLUMN_SPECS,
    CORE_GRID_SERVER_GRID_ID,
} from "./core-grid.constants";

export const CORE_GRID_CLIENT_MODULES: Module[] = [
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
    DateFilterModule,
    NumberEditorModule,
    SelectEditorModule,
    TooltipModule,
    RenderApiModule,
];

export const CORE_GRID_SERVER_MODULES: Module[] = [
    InfiniteRowModelModule,
    ColumnApiModule,
    RowApiModule,
    CellApiModule,
    CellStyleModule,
    EventApiModule,
    GridStateModule,
    LocaleModule,
    PaginationModule,
    TextFilterModule,
    NumberFilterModule,
    DateFilterModule,
    TooltipModule,
    RenderApiModule,
];

export const CORE_GRID_SERVER_COLUMN_SPECS: readonly GridColumnSpec<Order>[] =
    CORE_GRID_ORDER_COLUMN_SPECS.map((spec) => ({
        ...spec,
        editable: false,
        ...(spec.id === "createdAt"
            ? { filter: "agDateColumnFilter" as const }
            : {}),
    }));

export const CORE_GRID_SERVER_COLUMN_DEFS = resolveGridColumns(
    CORE_GRID_SERVER_COLUMN_SPECS,
    { gridId: CORE_GRID_SERVER_GRID_ID },
);

export const CORE_GRID_DEFAULT_COL_DEF: ColDef<Order> = {
    resizable: true,
    sortable: true,
    minWidth: 80,
    tooltipComponent: WkGridTooltip,
};

export const CORE_GRID_GET_ROW_ID = (params: {
    readonly data: Order;
}): string => params.data.id;

export const CORE_GRID_OVERLAY_SELECTOR: OverlaySelectorFunc<Order> = (
    params,
) => {
    switch (params.overlayType) {
        case "loading":
            return { component: WkGridLoadingOverlay };
        case "noRows":
            return { component: WkGridNoRowsOverlay };
        case "noMatchingRows":
            return { component: WkGridNoMatchingRowsOverlay };
        default:
            return undefined;
    }
};
