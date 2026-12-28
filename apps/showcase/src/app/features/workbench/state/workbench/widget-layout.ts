import { createUuid } from "../../../../core/utils/create-uuid";
import {
    WIDGET_GRID_COLUMNS,
    WIDGET_GRID_MAX_ROWS,
    WIDGET_MAX_COLS,
    WIDGET_MAX_ROWS,
    WIDGET_MIN_COLS,
    WIDGET_MIN_ROWS,
} from "../../constants/widget-grid.constants";
import type { WidgetLayout, WidgetSize } from "../../models/workbench.model";

function clamp(value: number, minimum: number, maximum: number): number {
    const safe = Number.isFinite(value) ? Math.round(value) : minimum;
    return Math.min(maximum, Math.max(minimum, safe));
}

export interface WidgetDefaultSizeSource {
    readonly defaultCols: number;
    readonly defaultRows: number;
}

export function clampWidgetSize(size: WidgetSize): WidgetSize {
    return {
        cols: clamp(size.cols, WIDGET_MIN_COLS, WIDGET_MAX_COLS),
        rows: clamp(size.rows, WIDGET_MIN_ROWS, WIDGET_MAX_ROWS),
    };
}

export function widgetDefaultSize(
    definition: WidgetDefaultSizeSource,
): WidgetSize {
    return clampWidgetSize({
        cols: definition.defaultCols,
        rows: definition.defaultRows,
    });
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

function layoutsOverlap(first: WidgetLayout, second: WidgetLayout): boolean {
    return (
        first.x < second.x + second.cols &&
        first.x + first.cols > second.x &&
        first.y < second.y + second.rows &&
        first.y + first.rows > second.y
    );
}

function layoutFits(
    occupied: readonly WidgetLayout[],
    x: number,
    y: number,
    size: WidgetSize,
): boolean {
    if (x < 0 || y < 0 || x + size.cols > WIDGET_GRID_COLUMNS) {
        return false;
    }
    const candidate: WidgetLayout = { x, y, ...size };
    return !occupied.some((layout) => layoutsOverlap(candidate, layout));
}

function fallbackLayout(
    occupied: readonly WidgetLayout[],
    size: WidgetSize,
): WidgetLayout {
    const fallbackY = occupied.reduce(
        (max, layout) => Math.max(max, layout.y + layout.rows),
        0,
    );
    return { x: 0, y: fallbackY, ...size };
}

export function findAvailableLayout(
    occupied: readonly WidgetLayout[],
    size: WidgetSize,
    preferred?: Pick<WidgetLayout, "x" | "y">,
): WidgetLayout {
    const clamped = clampWidgetSize(size);
    if (preferred && layoutFits(occupied, preferred.x, preferred.y, clamped)) {
        return { x: preferred.x, y: preferred.y, ...clamped };
    }

    const maxStartY = Math.max(0, WIDGET_GRID_MAX_ROWS - clamped.rows);
    for (let y = 0; y <= maxStartY; y += 1) {
        for (let x = 0; x <= WIDGET_GRID_COLUMNS - clamped.cols; x += 1) {
            if (layoutFits(occupied, x, y, clamped)) {
                return { x, y, ...clamped };
            }
        }
    }

    return fallbackLayout(occupied, clamped);
}

export function findNearestAvailableLayout(
    occupied: readonly WidgetLayout[],
    size: WidgetSize,
    preferred: Pick<WidgetLayout, "x" | "y">,
): WidgetLayout {
    const clamped = clampWidgetSize(size);
    const startX = clamp(preferred.x, 0, WIDGET_GRID_COLUMNS - clamped.cols);
    const startY = clamp(preferred.y, 0, WIDGET_GRID_MAX_ROWS - clamped.rows);
    if (layoutFits(occupied, startX, startY, clamped)) {
        return { x: startX, y: startY, ...clamped };
    }

    let nearest:
        | { readonly layout: WidgetLayout; readonly distance: number }
        | undefined;
    const maxStartY = Math.max(0, WIDGET_GRID_MAX_ROWS - clamped.rows);
    for (let y = 0; y <= maxStartY; y += 1) {
        for (let x = 0; x <= WIDGET_GRID_COLUMNS - clamped.cols; x += 1) {
            if (!layoutFits(occupied, x, y, clamped)) {
                continue;
            }
            const distance =
                (x - startX) * (x - startX) + (y - startY) * (y - startY);
            if (
                !nearest ||
                distance < nearest.distance ||
                (distance === nearest.distance &&
                    (y < nearest.layout.y ||
                        (y === nearest.layout.y && x < nearest.layout.x)))
            ) {
                nearest = { layout: { x, y, ...clamped }, distance };
            }
        }
    }

    return nearest?.layout ?? fallbackLayout(occupied, clamped);
}

export function resolveWidgetPlacement(
    occupied: readonly WidgetLayout[],
    size: WidgetSize,
    preferred?: Pick<WidgetLayout, "x" | "y">,
): WidgetLayout {
    return preferred
        ? findNearestAvailableLayout(occupied, size, preferred)
        : findAvailableLayout(occupied, size);
}

export function createWidgetUuid(): string {
    return createUuid();
}
