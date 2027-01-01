import { DsDialogPosition, DsDialogSize } from "../dialog.types";

export const DEFAULT_MIN_WIDTH = 320;
export const DEFAULT_MIN_HEIGHT = 240;
const KEYBOARD_RESIZE_STEP = 16;
export const VIEWPORT_MARGIN = 8;

export function normalizeDimension(
    value: number | undefined,
): number | undefined {
    return typeof value === "number" && Number.isFinite(value) && value > 0
        ? Math.round(value)
        : undefined;
}

export function clamp(value: number, minimum: number, maximum: number): number {
    if (maximum < minimum) {
        return minimum;
    }
    return Math.min(Math.max(value, minimum), maximum);
}

export function clampDialogPosition(
    left: number,
    top: number,
    width: number,
    height: number,
    viewport: DsDialogSize,
): DsDialogPosition {
    const maxLeft = Math.max(0, viewport.width - width);
    const maxTop = Math.max(0, viewport.height - height);
    return {
        left: Math.round(clamp(left, 0, maxLeft)),
        top: Math.round(clamp(top, 0, maxTop)),
    };
}

export function clampDialogSize(
    width: number,
    height: number,
    minWidth: number,
    minHeight: number,
    viewport: DsDialogSize,
    origin: DsDialogPosition | null | undefined,
): DsDialogSize {
    const position = origin ?? { left: 0, top: 0 };
    const maxWidth =
        viewport.width > 0
            ? Math.max(
                  minWidth,
                  viewport.width - position.left - VIEWPORT_MARGIN,
              )
            : Number.POSITIVE_INFINITY;
    const maxHeight =
        viewport.height > 0
            ? Math.max(
                  minHeight,
                  viewport.height - position.top - VIEWPORT_MARGIN,
              )
            : Number.POSITIVE_INFINITY;
    return {
        width: Math.round(clamp(width, minWidth, maxWidth)),
        height: Math.round(clamp(height, minHeight, maxHeight)),
    };
}

export function pinnedDialogGeometry(
    rect: DOMRect,
    width: number | undefined,
    height: number | undefined,
): DsDialogSize & { readonly position: DsDialogPosition } {
    return {
        position: {
            left: Math.round(rect.left),
            top: Math.round(rect.top),
        },
        width: width ?? Math.round(rect.width),
        height: height ?? Math.round(rect.height),
    };
}

export function keyboardResizeSize(
    key: string,
    shiftKey: boolean,
    width: number,
    height: number,
    canAdjustWidth: boolean,
    canAdjustHeight: boolean,
    minWidth: number,
    minHeight: number,
    maxWidth: number,
    maxHeight: number,
): DsDialogSize | null {
    const step = shiftKey ? KEYBOARD_RESIZE_STEP * 3 : KEYBOARD_RESIZE_STEP;
    let nextWidth = width;
    let nextHeight = height;
    switch (key) {
        case "ArrowLeft":
            if (!canAdjustWidth) {
                return null;
            }
            nextWidth -= step;
            break;
        case "ArrowRight":
            if (!canAdjustWidth) {
                return null;
            }
            nextWidth += step;
            break;
        case "ArrowUp":
            if (!canAdjustHeight) {
                return null;
            }
            nextHeight -= step;
            break;
        case "ArrowDown":
            if (!canAdjustHeight) {
                return null;
            }
            nextHeight += step;
            break;
        case "Home":
            if (canAdjustWidth) {
                nextWidth = minWidth;
            }
            if (canAdjustHeight) {
                nextHeight = minHeight;
            }
            break;
        case "End":
            if (canAdjustWidth) {
                nextWidth = maxWidth;
            }
            if (canAdjustHeight) {
                nextHeight = maxHeight;
            }
            break;
        default:
            return null;
    }
    return { width: nextWidth, height: nextHeight };
}
