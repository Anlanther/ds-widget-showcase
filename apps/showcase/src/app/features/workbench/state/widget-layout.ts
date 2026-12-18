import {
    WIDGET_DEFAULT_COLS,
    WIDGET_DEFAULT_ROWS,
    WIDGET_GRID_COLUMNS,
    WIDGET_GRID_MAX_ROWS,
    WIDGET_MAX_COLS,
    WIDGET_MAX_ROWS,
    WIDGET_MIN_COLS,
    WIDGET_MIN_ROWS,
} from "../constants/widget-grid.constants";
import type { WidgetLayout, WidgetSize } from "../models/workbench.model";

function clamp(value: number, minimum: number, maximum: number): number {
    const safe = Number.isFinite(value) ? Math.round(value) : minimum;
    return Math.min(maximum, Math.max(minimum, safe));
}

export function clampWidgetSize(size: WidgetSize): WidgetSize {
    return {
        cols: clamp(size.cols, WIDGET_MIN_COLS, WIDGET_MAX_COLS),
        rows: clamp(size.rows, WIDGET_MIN_ROWS, WIDGET_MAX_ROWS),
    };
}

export function normalizeWidgetLayout(layout: WidgetLayout): WidgetLayout {
    const size = clampWidgetSize(layout);
    return {
        x: Math.max(0, clamp(layout.x, 0, WIDGET_GRID_COLUMNS - size.cols)),
        y: Math.max(0, clamp(layout.y, 0, WIDGET_GRID_MAX_ROWS - size.rows)),
        cols: size.cols,
        rows: size.rows,
    };
}

export function createInitialLayout(
    index: number,
    size: WidgetSize = {
        cols: WIDGET_DEFAULT_COLS,
        rows: WIDGET_DEFAULT_ROWS,
    },
): WidgetLayout {
    const columnsPerRow = Math.max(
        1,
        Math.floor(WIDGET_GRID_COLUMNS / size.cols),
    );
    return {
        x: (index % columnsPerRow) * size.cols,
        y: Math.floor(index / columnsPerRow) * size.rows,
        cols: size.cols,
        rows: size.rows,
    };
}

function layoutsOverlap(first: WidgetLayout, second: WidgetLayout): boolean {
    return (
        first.x < second.x + second.cols &&
        first.x + first.cols > second.x &&
        first.y < second.y + second.rows &&
        first.y + first.rows > second.y
    );
}

export function findAvailableLayout(
    occupied: readonly WidgetLayout[],
    size: WidgetSize,
    preferred?: Pick<WidgetLayout, "x" | "y">,
): WidgetLayout {
    const clamped = clampWidgetSize(size);
    const fits = (x: number, y: number): boolean => {
        if (x < 0 || y < 0 || x + clamped.cols > WIDGET_GRID_COLUMNS) {
            return false;
        }
        const candidate: WidgetLayout = { x, y, ...clamped };
        return !occupied.some((layout) => layoutsOverlap(candidate, layout));
    };

    if (preferred && fits(preferred.x, preferred.y)) {
        return { x: preferred.x, y: preferred.y, ...clamped };
    }

    const maxStartY = Math.max(0, WIDGET_GRID_MAX_ROWS - clamped.rows);
    for (let y = 0; y <= maxStartY; y += 1) {
        for (let x = 0; x <= WIDGET_GRID_COLUMNS - clamped.cols; x += 1) {
            if (fits(x, y)) {
                return { x, y, ...clamped };
            }
        }
    }

    const fallbackY = occupied.reduce(
        (max, layout) => Math.max(max, layout.y + layout.rows),
        0,
    );
    return { x: 0, y: fallbackY, ...clamped };
}

export function createWidgetUuid(): string {
    if (
        typeof crypto !== "undefined" &&
        typeof crypto.randomUUID === "function"
    ) {
        return crypto.randomUUID();
    }
    return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(
        /[xy]/g,
        (character) => {
            const random = Math.floor(Math.random() * 16);
            const value = character === "x" ? random : (random & 0x3) | 0x8;
            return value.toString(16);
        },
    );
}
