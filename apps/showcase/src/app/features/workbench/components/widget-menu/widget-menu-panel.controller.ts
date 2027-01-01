import { signal } from "@angular/core";
import type { ElementRef } from "@angular/core";
import { WIDGET_MENU_HEADER_SELECTOR } from "./constants/widget-menu.constants";
import {
    clampWidgetMenuPosition,
    dragWidgetMenuPosition,
    initialWidgetMenuPosition,
    keyboardWidgetMenuPosition,
    type WidgetMenuDrag,
    type WidgetMenuPoint,
} from "./utils/widget-menu-position.utils";

export class WidgetMenuPanelController {
    private parent: HTMLElement | null = null;
    private resizeObserver: ResizeObserver | undefined;
    private drag: WidgetMenuDrag | undefined;

    readonly position = signal<WidgetMenuPoint>(
        { x: 0, y: 0 },
        { debugName: "widgetMenu.position" },
    );
    readonly dragging = signal(false, { debugName: "widgetMenu.dragging" });
    readonly placed = signal(false, { debugName: "widgetMenu.placed" });

    constructor(private readonly host: ElementRef<HTMLElement>) {}

    initialize(): void {
        const host = this.host.nativeElement;
        const parent = host.parentElement;
        if (!parent) {
            return;
        }
        this.parent = parent;
        const parentRect = parent.getBoundingClientRect();
        const header = parent.querySelector<HTMLElement>(
            WIDGET_MENU_HEADER_SELECTOR,
        );
        this.placed.set(true);
        this.setPosition(
            initialWidgetMenuPosition({
                parentWidth: parent.clientWidth,
                hostWidth: host.offsetWidth,
                headerBottom: header?.getBoundingClientRect().bottom,
                parentTop: parentRect.top,
            }),
        );

        if (typeof ResizeObserver !== "undefined") {
            this.resizeObserver = new ResizeObserver(() =>
                this.clampPosition(),
            );
            this.resizeObserver.observe(parent);
            this.resizeObserver.observe(host);
        }
    }

    startDrag(event: PointerEvent): void {
        if (event.button !== 0 || !event.isPrimary) {
            return;
        }
        const handle = event.currentTarget;
        if (!(handle instanceof HTMLElement)) {
            return;
        }
        event.preventDefault();
        const button =
            event.target instanceof Element
                ? event.target.closest("button")
                : null;
        if (button instanceof HTMLElement) {
            button.focus({ preventScroll: true });
        } else {
            handle.focus({ preventScroll: true });
        }
        handle.setPointerCapture(event.pointerId);
        this.drag = {
            pointerId: event.pointerId,
            startX: event.clientX,
            startY: event.clientY,
            originX: this.position().x,
            originY: this.position().y,
        };
        this.dragging.set(true);
    }

    moveDrag(event: PointerEvent): void {
        const drag = this.drag;
        if (!drag || drag.pointerId !== event.pointerId) {
            return;
        }
        this.setPosition(
            dragWidgetMenuPosition(drag, event.clientX, event.clientY),
        );
    }

    endDrag(event: PointerEvent): void {
        const drag = this.drag;
        if (!drag || drag.pointerId !== event.pointerId) {
            return;
        }
        const handle = event.currentTarget;
        if (
            handle instanceof HTMLElement &&
            handle.hasPointerCapture(event.pointerId)
        ) {
            handle.releasePointerCapture(event.pointerId);
        }
        this.drag = undefined;
        this.dragging.set(false);
    }

    moveWithKeyboard(event: KeyboardEvent): void {
        const next = keyboardWidgetMenuPosition(
            this.position(),
            event.key,
            event.shiftKey,
        );
        if (!next) {
            return;
        }
        event.preventDefault();
        this.setPosition(next);
    }

    destroy(): void {
        this.resizeObserver?.disconnect();
        this.resizeObserver = undefined;
        this.drag = undefined;
    }

    private clampPosition(): void {
        if (!this.placed()) {
            return;
        }
        this.setPosition(this.position());
    }

    private setPosition(point: WidgetMenuPoint): void {
        const parent = this.parent;
        if (!parent) {
            this.position.set(point);
            return;
        }
        const host = this.host.nativeElement;
        this.position.set(
            clampWidgetMenuPosition(point, {
                parentWidth: parent.clientWidth,
                parentHeight: parent.clientHeight,
                hostWidth: host.offsetWidth,
                hostHeight: host.offsetHeight,
            }),
        );
    }
}
