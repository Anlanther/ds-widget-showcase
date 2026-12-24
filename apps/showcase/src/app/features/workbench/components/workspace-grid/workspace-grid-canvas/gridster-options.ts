import {
    CompactType,
    DisplayGrid,
    GridType,
    type GridsterConfig,
} from "angular-gridster2";
import {
    WIDGET_GRID_COLUMNS,
    WIDGET_GRID_MARGIN,
    WIDGET_GRID_MAX_ROWS,
    WIDGET_MAX_COLS,
    WIDGET_MAX_ROWS,
    WIDGET_MIN_COLS,
    WIDGET_MIN_ROWS,
    widgetGridMinRowsForHeight,
} from "../../../constants/widget-grid.constants";

export function createGridsterOptions(gridHeight: number): GridsterConfig {
    return {
        gridType: GridType.Fit,
        compactType: CompactType.CompactUp,
        margin: WIDGET_GRID_MARGIN,
        outerMargin: false,
        minCols: WIDGET_GRID_COLUMNS,
        maxCols: WIDGET_GRID_COLUMNS,
        minRows: widgetGridMinRowsForHeight(gridHeight),
        maxRows: WIDGET_GRID_MAX_ROWS,
        minItemCols: WIDGET_MIN_COLS,
        minItemRows: WIDGET_MIN_ROWS,
        maxItemCols: WIDGET_MAX_COLS,
        maxItemRows: WIDGET_MAX_ROWS,
        // Keep the height-fitting grid layout at narrow widths instead of
        // allowing Gridster's mobile mode to stack and scroll items.
        mobileBreakpoint: 0,
        draggable: {
            enabled: true,
            ignoreContent: true,
            dragHandleClass: "widget-drag-handle",
        },
        resizable: {
            enabled: true,
            handles: {
                n: false,
                e: true,
                s: true,
                w: false,
                ne: false,
                se: true,
                sw: false,
                nw: false,
            },
        },
        swap: false,
        pushItems: true,
        pushDirections: {
            north: true,
            east: true,
            south: true,
            west: true,
        },
        displayGrid: DisplayGrid.OnDragAndResize,
        scrollToNewItems: false,
        disableWarnings: true,
    };
}
