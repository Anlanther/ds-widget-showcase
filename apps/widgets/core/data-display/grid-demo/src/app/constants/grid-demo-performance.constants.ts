import type { ColDef, Module } from "ag-grid-community";
import {
    CellApiModule,
    CellStyleModule,
    CheckboxEditorModule,
    ClientSideRowModelApiModule,
    ClientSideRowModelModule,
    ColumnApiModule,
    CsvExportModule,
    DragAndDropModule,
    EventApiModule,
    GridStateModule,
    LocaleModule,
    NumberEditorModule,
    NumberFilterModule,
    QuickFilterModule,
    RenderApiModule,
    RowApiModule,
    RowDragModule,
    RowSelectionModule,
    TextEditorModule,
    TextFilterModule,
    TooltipModule,
    UndoRedoEditModule,
} from "ag-grid-community";
import {
    AggregationModule,
    CellSelectionModule,
    ClipboardModule,
    ColumnMenuModule,
    ColumnsToolPanelModule,
    ContextMenuModule,
    ExcelExportModule,
    MultiFilterModule,
    NewFiltersToolPanelModule,
    PivotModule,
    RichSelectModule,
    RowGroupingModule,
    RowGroupingPanelModule,
    RowNumbersModule,
    SetFilterModule,
    ShowValuesAsModule,
    SideBarModule,
    StatusBarModule,
} from "ag-grid-enterprise";
import { gridDemoDefaultColDef } from "./grid-demo.shared.constants";

export const GRID_DEMO_PERFORMANCE_GRID_ID = "performance-rows";

export interface GridDemoPerformanceSizeOption {
    readonly value: string;
    readonly label: string;
    readonly rowCount: number;
    readonly columnCount: number;
}

export const GRID_DEMO_PERFORMANCE_DESKTOP_SIZES: readonly GridDemoPerformanceSizeOption[] =
    [
        { value: "100x22", label: "100 Rows, 22 Cols", rowCount: 100, columnCount: 22 },
        {
            value: "1000x22",
            label: "1,000 Rows, 22 Cols",
            rowCount: 1000,
            columnCount: 22,
        },
        {
            value: "10000x100",
            label: "10,000 Rows, 100 Cols",
            rowCount: 10000,
            columnCount: 100,
        },
        {
            value: "50000x22",
            label: "50,000 Rows, 22 Cols",
            rowCount: 50000,
            columnCount: 22,
        },
        {
            value: "100000x22",
            label: "100,000 Rows, 22 Cols",
            rowCount: 100000,
            columnCount: 22,
        },
    ];

export const GRID_DEMO_PERFORMANCE_MOBILE_SIZES: readonly GridDemoPerformanceSizeOption[] =
    [
        { value: "100x18", label: "100 Rows, 18 Cols", rowCount: 100, columnCount: 18 },
        {
            value: "1000x18",
            label: "1,000 Rows, 18 Cols",
            rowCount: 1000,
            columnCount: 18,
        },
    ];

export const GRID_DEMO_PERFORMANCE_DEFAULT_SIZE = "1000x22";

export const GRID_DEMO_PERFORMANCE_MODULES: readonly Module[] = [
    ClientSideRowModelModule,
    ClientSideRowModelApiModule,
    ColumnApiModule,
    RowApiModule,
    CellApiModule,
    CellStyleModule,
    CheckboxEditorModule,
    EventApiModule,
    GridStateModule,
    LocaleModule,
    TextFilterModule,
    NumberFilterModule,
    TextEditorModule,
    NumberEditorModule,
    QuickFilterModule,
    RowSelectionModule,
    TooltipModule,
    RenderApiModule,
    RowDragModule,
    DragAndDropModule,
    CsvExportModule,
    UndoRedoEditModule,
    RowGroupingModule,
    RowGroupingPanelModule,
    PivotModule,
    AggregationModule,
    ShowValuesAsModule,
    StatusBarModule,
    SideBarModule,
    ColumnsToolPanelModule,
    NewFiltersToolPanelModule,
    ColumnMenuModule,
    ContextMenuModule,
    CellSelectionModule,
    ClipboardModule,
    RowNumbersModule,
    ExcelExportModule,
    RichSelectModule,
    SetFilterModule,
    MultiFilterModule,
];

export const GRID_DEMO_PERFORMANCE_DEFAULT_COL_DEF: ColDef = {
    ...gridDemoDefaultColDef(),
    minWidth: 50,
    editable: true,
    filter: true,
    floatingFilter: true,
    enableCellChangeFlash: true,
};
