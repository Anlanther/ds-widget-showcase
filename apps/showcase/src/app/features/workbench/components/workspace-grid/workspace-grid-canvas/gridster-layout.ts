import {
    WIDGET_GRID_COLLAPSED_ROWS,
    WIDGET_GRID_FIXED_ROW_HEIGHT,
    WIDGET_GRID_MARGIN,
    WIDGET_GRID_MAX_ROWS,
    WIDGET_GRID_MIN_ROWS,
    widgetGridCollapsedRowsForPitch,
} from "../../../constants/widget-grid.constants";
import type { WorkspaceLayoutMode } from "../../../models/workbench.model";
import type { WorkspaceWidgetView } from "../workspace-grid.model";

export function gridFitRows(
    views: readonly WorkspaceWidgetView[],
): number {
    const contentRows = views.reduce(
        (bottom, { widget }) =>
            Math.max(bottom, widget.layout.y + widget.layout.rows),
        0,
    );
    return Math.min(
        WIDGET_GRID_MAX_ROWS,
        Math.max(WIDGET_GRID_MIN_ROWS, contentRows),
    );
}

export function gridFitRowPitch(
    gridHeight: number,
    fitRows: number,
): number {
    if (!Number.isFinite(gridHeight) || gridHeight <= 0) {
        return WIDGET_GRID_FIXED_ROW_HEIGHT + WIDGET_GRID_MARGIN;
    }
    return (gridHeight + WIDGET_GRID_MARGIN) / fitRows;
}

export function gridCollapsedRows(
    layoutMode: WorkspaceLayoutMode,
    fitRowPitch: number,
): number {
    return layoutMode === "scroll"
        ? WIDGET_GRID_COLLAPSED_ROWS
        : widgetGridCollapsedRowsForPitch(fitRowPitch);
}
