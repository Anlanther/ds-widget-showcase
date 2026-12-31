export const WIDGET_GRID_COLUMNS = 12;
export const WIDGET_GRID_MIN_ROWS = 2;
export const WIDGET_GRID_MAX_ROWS = 64;
export const WIDGET_GRID_MARGIN = 8;
export const WIDGET_GRID_FIXED_ROW_HEIGHT = 72;
// Collapsed cards should be roughly as tall as the widget frame header.
export const WIDGET_COLLAPSED_HEIGHT = 36;
// Gridster item height is (rowPitch * rows) - margin, so a fractional row span
// lets a collapsed item occupy a header-height slot instead of a full row.
export const WIDGET_GRID_COLLAPSED_ROWS =
    (WIDGET_COLLAPSED_HEIGHT + WIDGET_GRID_MARGIN) /
    (WIDGET_GRID_FIXED_ROW_HEIGHT + WIDGET_GRID_MARGIN);

export function widgetGridCollapsedRowsForPitch(rowPitch: number): number {
    if (!Number.isFinite(rowPitch) || rowPitch <= 0) {
        return WIDGET_GRID_COLLAPSED_ROWS;
    }
    return (WIDGET_COLLAPSED_HEIGHT + WIDGET_GRID_MARGIN) / rowPitch;
}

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
export const WIDGET_STACK_MIN_HEIGHT = 320;
export const WIDGET_STACK_MAX_HEIGHT = 760;
export const WIDGET_STACK_ROW_HEIGHT = 88;
export const WIDGET_STACK_COLLAPSED_HEIGHT = WIDGET_COLLAPSED_HEIGHT;

export function widgetStackHeightForRows(rows: number): number {
    const safeRows = Number.isFinite(rows) && rows > 0 ? rows : WIDGET_MIN_ROWS;
    const height = safeRows * WIDGET_STACK_ROW_HEIGHT - WIDGET_GRID_MARGIN;
    return Math.min(
        WIDGET_STACK_MAX_HEIGHT,
        Math.max(WIDGET_STACK_MIN_HEIGHT, height),
    );
}
