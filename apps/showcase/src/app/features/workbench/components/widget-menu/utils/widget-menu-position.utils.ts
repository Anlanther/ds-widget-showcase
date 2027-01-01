import {
    WIDGET_MENU_KEYBOARD_STEP,
    WIDGET_MENU_KEYBOARD_STEP_LARGE,
    WIDGET_MENU_POSITION_MARGIN,
} from "../constants/widget-menu.constants";

export interface WidgetMenuPoint {
    readonly x: number;
    readonly y: number;
}

export interface WidgetMenuDrag {
    readonly pointerId: number;
    readonly startX: number;
    readonly startY: number;
    readonly originX: number;
    readonly originY: number;
}

export function initialWidgetMenuPosition({
    parentWidth,
    hostWidth,
    headerBottom,
    parentTop,
}: {
    readonly parentWidth: number;
    readonly hostWidth: number;
    readonly headerBottom: number | undefined;
    readonly parentTop: number;
}): WidgetMenuPoint {
    const desiredTop =
        headerBottom !== undefined
            ? headerBottom - parentTop + WIDGET_MENU_POSITION_MARGIN
            : WIDGET_MENU_POSITION_MARGIN;
    return {
        x: parentWidth - hostWidth - WIDGET_MENU_POSITION_MARGIN,
        y: desiredTop,
    };
}

export function clampWidgetMenuPosition(
    point: WidgetMenuPoint,
    {
        parentWidth,
        parentHeight,
        hostWidth,
        hostHeight,
    }: {
        readonly parentWidth: number;
        readonly parentHeight: number;
        readonly hostWidth: number;
        readonly hostHeight: number;
    },
): WidgetMenuPoint {
    const maxX = Math.max(0, parentWidth - hostWidth);
    const maxY = Math.max(0, parentHeight - hostHeight);
    return {
        x: Math.min(maxX, Math.max(0, point.x)),
        y: Math.min(maxY, Math.max(0, point.y)),
    };
}

export function keyboardWidgetMenuPosition(
    current: WidgetMenuPoint,
    key: string,
    shiftKey: boolean,
): WidgetMenuPoint | null {
    const step = shiftKey
        ? WIDGET_MENU_KEYBOARD_STEP_LARGE
        : WIDGET_MENU_KEYBOARD_STEP;
    let x = current.x;
    let y = current.y;
    switch (key) {
        case "ArrowLeft":
            x -= step;
            break;
        case "ArrowRight":
            x += step;
            break;
        case "ArrowUp":
            y -= step;
            break;
        case "ArrowDown":
            y += step;
            break;
        default:
            return null;
    }
    return { x, y };
}

export function dragWidgetMenuPosition(
    drag: WidgetMenuDrag,
    clientX: number,
    clientY: number,
): WidgetMenuPoint {
    return {
        x: drag.originX + clientX - drag.startX,
        y: drag.originY + clientY - drag.startY,
    };
}
