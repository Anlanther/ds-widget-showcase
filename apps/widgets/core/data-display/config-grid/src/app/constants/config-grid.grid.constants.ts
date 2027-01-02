import type {
    ColDef,
    Module,
    OverlaySelectorFunc,
} from "ag-grid-community";
import {
    CellApiModule,
    CellStyleModule,
    CheckboxEditorModule,
    ClientSideRowModelApiModule,
    ClientSideRowModelModule,
    ColumnApiModule,
    DateFilterModule,
    EventApiModule,
    LocaleModule,
    NumberEditorModule,
    NumberFilterModule,
    PaginationModule,
    PaginationPageNumbersModule,
    PinnedRowModule,
    QuickFilterModule,
    RenderApiModule,
    RowApiModule,
    RowSelectionModule,
    SelectEditorModule,
    TextEditorModule,
    TextFilterModule,
    TooltipModule,
} from "ag-grid-community";
import type { CoreDemoGridRow } from "@core-demo-service/core-demo-service";
import {
    WkGridLoadingOverlay,
    WkGridNoMatchingRowsOverlay,
    WkGridNoRowsOverlay,
    WkGridTooltip,
} from "@widget-kit/grid";

export const CONFIG_GRID_MODULES: Module[] = [
    ClientSideRowModelModule,
    ClientSideRowModelApiModule,
    ColumnApiModule,
    RowApiModule,
    CellApiModule,
    CellStyleModule,
    EventApiModule,
    LocaleModule,
    PaginationModule,
    PaginationPageNumbersModule,
    PinnedRowModule,
    QuickFilterModule,
    RowSelectionModule,
    TextFilterModule,
    NumberFilterModule,
    DateFilterModule,
    TextEditorModule,
    NumberEditorModule,
    SelectEditorModule,
    CheckboxEditorModule,
    TooltipModule,
    RenderApiModule,
];

export const CONFIG_GRID_DEFAULT_COL_DEF: ColDef<CoreDemoGridRow> = {
    resizable: true,
    sortable: true,
    minWidth: 80,
    tooltipComponent: WkGridTooltip,
};

export const CONFIG_GRID_GET_ROW_ID = (params: {
    readonly data: CoreDemoGridRow;
}): string => {
    const id = params.data["id"];
    return id === undefined || id === null
        ? JSON.stringify(params.data)
        : String(id);
};

export const CONFIG_GRID_OVERLAY_SELECTOR: OverlaySelectorFunc<CoreDemoGridRow> = (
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
