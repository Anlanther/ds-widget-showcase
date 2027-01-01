import {
    CompactType,
    DisplayGrid,
    GridType,
    type GridsterConfig,
} from "angular-gridster2";
import {
    WIDGET_GRID_COLUMNS,
    WIDGET_GRID_FIXED_ROW_HEIGHT,
    WIDGET_GRID_MARGIN,
    WIDGET_GRID_MAX_ROWS,
    WIDGET_GRID_MIN_ROWS,
    WIDGET_MAX_COLS,
    WIDGET_MAX_ROWS,
    WIDGET_MIN_COLS,
    WIDGET_MIN_ROWS,
    widgetGridMinRowsForHeight,
} from "../../../constants/widget-grid.constants";
import type { WorkspaceLayoutMode } from "../../../models/workbench.model";

export function createGridsterOptions(
    gridHeight: number,
    layoutMode: WorkspaceLayoutMode,
    fitMinRows = WIDGET_GRID_MIN_ROWS,
): GridsterConfig {
    const scrolling = layoutMode === "scroll";
    return {
        gridType: scrolling ? GridType.VerticalFixed : GridType.Fit,
        ...(scrolling ? { fixedRowHeight: WIDGET_GRID_FIXED_ROW_HEIGHT } : {}),
        compactType: CompactType.None,
        margin: WIDGET_GRID_MARGIN,
        outerMargin: false,
        minCols: WIDGET_GRID_COLUMNS,
        maxCols: WIDGET_GRID_COLUMNS,
        minRows: scrolling
            ? widgetGridMinRowsForHeight(gridHeight)
            : Math.min(
                  WIDGET_GRID_MAX_ROWS,
                  Math.max(WIDGET_GRID_MIN_ROWS, fitMinRows),
              ),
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
        useTransformPositioning: false,
        scrollToNewItems: false,
        disableWarnings: true,
    };
}
