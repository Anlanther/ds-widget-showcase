export const WIDGET_GRID_COLUMNS = 12;
export const WIDGET_GRID_MIN_ROWS = 2;
export const WIDGET_GRID_MAX_ROWS = 64;
export const WIDGET_GRID_MARGIN = 16;
export const WIDGET_GRID_FIXED_ROW_HEIGHT = 72;

export function widgetGridMinRowsForHeight(height: number): number {
    if (!Number.isFinite(height) || height <= 0) {
        return WIDGET_GRID_MIN_ROWS;
    }
    const rowPitch = WIDGET_GRID_FIXED_ROW_HEIGHT + WIDGET_GRID_MARGIN;
    const visibleRows = Math.floor((height + WIDGET_GRID_MARGIN) / rowPitch);
    return Math.min(
        WIDGET_GRID_MAX_ROWS,
        Math.max(WIDGET_GRID_MIN_ROWS, visibleRows),
    );
}

export const WIDGET_DEFAULT_COLS = 4;
export const WIDGET_DEFAULT_ROWS = 4;
export const WIDGET_MIN_COLS = 2;
export const WIDGET_MIN_ROWS = 2;
export const WIDGET_MAX_COLS = WIDGET_GRID_COLUMNS;
export const WIDGET_MAX_ROWS = WIDGET_GRID_MAX_ROWS;
