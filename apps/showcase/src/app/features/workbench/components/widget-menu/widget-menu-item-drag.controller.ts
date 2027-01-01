import type { WidgetMenuWidget } from "../../models/widget-menu.model";
import type { WidgetPlacementDropPreview } from "../../state/widget-placement-drag/widget-placement-drag.model";
import type { WidgetPlacementDragStore } from "../../state/widget-placement-drag/widget-placement-drag.store";
import { WIDGET_MENU_DRAG_THRESHOLD } from "./constants/widget-menu.constants";

interface WidgetMenuPointerDrag {
    readonly pointerId: number;
    readonly startX: number;
    readonly startY: number;
    readonly entry: WidgetMenuWidget;
    readonly source: HTMLElement;
    readonly origin: WidgetMenuDragOrigin;
    active: boolean;
    cancelled: boolean;
}

export interface WidgetMenuDragOrigin {
    readonly appId: string;
    readonly workspaceId: string;
}

export interface WidgetMenuDragDrop {
    readonly entry: WidgetMenuWidget;
    readonly preview: WidgetPlacementDropPreview;
}

export class WidgetMenuItemDragController {
    private pointerDrag: WidgetMenuPointerDrag | undefined;
    private escapeListener: ((event: KeyboardEvent) => void) | undefined;
    private suppressNextClick = false;
    private clickSuppressionTimer: number | undefined;

    constructor(private readonly placementDrag: WidgetPlacementDragStore) {}

    begin(
        event: PointerEvent,
        entry: WidgetMenuWidget,
        origin: WidgetMenuDragOrigin,
    ): void {
        if (event.button !== 0 || !event.isPrimary || this.pointerDrag) {
            return;
        }
        const source = event.currentTarget;
        if (!(source instanceof HTMLElement)) {
            return;
        }
        this.clearClickSuppression();
        try {
            source.setPointerCapture(event.pointerId);
        } catch {
            return;
        }
        this.pointerDrag = {
            pointerId: event.pointerId,
            startX: event.clientX,
            startY: event.clientY,
            entry,
            source,
            origin,
            active: false,
            cancelled: false,
        };
    }

    move(event: PointerEvent): void {
        const drag = this.pointerDrag;
        if (!drag || drag.pointerId !== event.pointerId || drag.cancelled) {
            return;
        }
        if (!drag.active) {
            const distance = Math.hypot(
                event.clientX - drag.startX,
                event.clientY - drag.startY,
            );
            if (distance < WIDGET_MENU_DRAG_THRESHOLD) {
                return;
            }
            drag.active = true;
            this.placementDrag.start(
                {
                    appId: drag.origin.appId,
                    workspaceId: drag.origin.workspaceId,
                    metadata: drag.entry.metadata,
                },
                { x: event.clientX, y: event.clientY },
            );
            this.installEscapeListener();
        }
        event.preventDefault();
        this.placementDrag.move({ x: event.clientX, y: event.clientY });
    }

    end(event: PointerEvent): WidgetMenuDragDrop | null {
        const drag = this.pointerDrag;
        if (!drag || drag.pointerId !== event.pointerId) {
            return null;
        }
        this.releasePointerCapture(drag);
        this.pointerDrag = undefined;
        this.removeEscapeListener();
        if (!drag.active && !drag.cancelled) {
            return null;
        }
        event.preventDefault();
        this.suppressClickAfterDrag();
        if (drag.cancelled) {
            return null;
        }
        const preview = this.placementDrag.finish();
        return preview ? { entry: drag.entry, preview } : null;
    }

    cancel(event: PointerEvent): void {
        const drag = this.pointerDrag;
        if (!drag || drag.pointerId !== event.pointerId) {
            return;
        }
        this.releasePointerCapture(drag);
        this.pointerDrag = undefined;
        this.removeEscapeListener();
        if (drag.active && !drag.cancelled) {
            this.placementDrag.cancel();
        }
    }

    cancelActive(): void {
        const drag = this.pointerDrag;
        this.pointerDrag = undefined;
        this.removeEscapeListener();
        if (!drag) {
            return;
        }
        this.releasePointerCapture(drag);
        if (drag.active && !drag.cancelled) {
            this.placementDrag.cancel();
        }
    }

    destroy(): void {
        this.cancelActive();
        this.clearClickSuppression();
    }

    consumeClickSuppression(event: Event): boolean {
        if (!this.suppressNextClick) {
            return false;
        }
        this.clearClickSuppression();
        event.preventDefault();
        event.stopPropagation();
        return true;
    }

    private installEscapeListener(): void {
        if (this.escapeListener) {
            return;
        }
        this.escapeListener = (event) => {
            if (event.key !== "Escape") {
                return;
            }
            const drag = this.pointerDrag;
            if (!drag) {
                return;
            }
            event.preventDefault();
            drag.cancelled = true;
            drag.active = false;
            this.placementDrag.cancel();
            this.removeEscapeListener();
        };
        window.addEventListener("keydown", this.escapeListener, true);
    }

    private removeEscapeListener(): void {
        if (!this.escapeListener) {
            return;
        }
        window.removeEventListener("keydown", this.escapeListener, true);
        this.escapeListener = undefined;
    }

    private releasePointerCapture(drag: WidgetMenuPointerDrag): void {
        try {
            if (drag.source.hasPointerCapture(drag.pointerId)) {
                drag.source.releasePointerCapture(drag.pointerId);
            }
        } catch {
            // Pointer capture can already be released by the browser.
        }
    }

    private suppressClickAfterDrag(): void {
        this.suppressNextClick = true;
        if (this.clickSuppressionTimer !== undefined) {
            window.clearTimeout(this.clickSuppressionTimer);
        }
        this.clickSuppressionTimer = window.setTimeout(() => {
            this.suppressNextClick = false;
            this.clickSuppressionTimer = undefined;
        }, 0);
    }

    private clearClickSuppression(): void {
        this.suppressNextClick = false;
        if (this.clickSuppressionTimer !== undefined) {
            window.clearTimeout(this.clickSuppressionTimer);
            this.clickSuppressionTimer = undefined;
        }
    }
}
