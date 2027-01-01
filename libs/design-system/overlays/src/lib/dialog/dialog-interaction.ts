import { Signal, WritableSignal, signal } from "@angular/core";
import {
    DsDialogPosition,
    DsDialogResizeDirection,
    DsDialogResizeKeyEvent,
    DsDialogResizeStartEvent,
    DsDialogSize,
} from "./dialog.types";
import {
    clampDialogPosition,
    clampDialogSize,
    keyboardResizeSize,
    pinnedDialogGeometry,
} from "./utils/dialog.utils";

interface DsDialogResizeGesture {
    readonly pointerId: number;
    readonly direction: DsDialogResizeDirection;
    readonly startX: number;
    readonly startY: number;
    readonly startWidth: number;
    readonly startHeight: number;
    readonly startLeft: number;
    readonly startTop: number;
    readonly handle: HTMLElement;
}

interface DsDialogMoveGesture {
    readonly pointerId: number;
    readonly startX: number;
    readonly startY: number;
    readonly startLeft: number;
    readonly startTop: number;
}

export interface DsDialogInteractionContext {
    readonly dialogElement: () => HTMLElement | null;
    readonly canMove: Signal<boolean>;
    readonly canResize: Signal<boolean>;
    readonly width: WritableSignal<number | undefined>;
    readonly height: WritableSignal<number | undefined>;
    readonly position: WritableSignal<DsDialogPosition | null>;
    readonly viewport: Signal<DsDialogSize>;
    readonly minWidth: Signal<number>;
    readonly minHeight: Signal<number>;
    readonly maxViewportWidth: Signal<number>;
    readonly maxViewportHeight: Signal<number>;
    readonly resized: (size: DsDialogSize) => void;
}

export class DsDialogInteraction {
    readonly resizing = signal(false, { debugName: "dialog.resizing" });
    readonly moving = signal(false, { debugName: "dialog.moving" });
    private resizeGesture: DsDialogResizeGesture | null = null;
    private moveGesture: DsDialogMoveGesture | null = null;

    constructor(private readonly host: DsDialogInteractionContext) {}

    startMove(event: PointerEvent): void {
        if (!this.host.canMove() || event.button !== 0 || !event.isPrimary) {
            return;
        }
        const element = this.host.dialogElement();
        if (!element) {
            return;
        }
        event.preventDefault();
        this.pinPosition();
        const rect = element.getBoundingClientRect();
        element.setPointerCapture(event.pointerId);
        this.moveGesture = {
            pointerId: event.pointerId,
            startX: event.clientX,
            startY: event.clientY,
            startLeft: rect.left,
            startTop: rect.top,
        };
        this.moving.set(true);
    }

    move(event: PointerEvent): void {
        const gesture = this.moveGesture;
        if (!gesture || gesture.pointerId !== event.pointerId) {
            return;
        }
        const element = this.host.dialogElement();
        if (!element) {
            return;
        }
        const rect = element.getBoundingClientRect();
        const left = gesture.startLeft + (event.clientX - gesture.startX);
        const top = gesture.startTop + (event.clientY - gesture.startY);
        this.host.position.set(
            clampDialogPosition(
                left,
                top,
                rect.width,
                rect.height,
                this.host.viewport(),
            ),
        );
    }

    endMove(event: PointerEvent): void {
        const gesture = this.moveGesture;
        if (!gesture || gesture.pointerId !== event.pointerId) {
            return;
        }
        const element = this.host.dialogElement();
        if (
            element?.isConnected &&
            element.hasPointerCapture(event.pointerId)
        ) {
            element.releasePointerCapture(event.pointerId);
        }
        this.moveGesture = null;
        this.moving.set(false);
    }

    startResize(payload: DsDialogResizeStartEvent): void {
        const { event, direction, handle } = payload;
        if (!this.host.canResize() || event.button !== 0 || !event.isPrimary) {
            return;
        }
        const element = this.host.dialogElement();
        if (!element) {
            return;
        }
        event.preventDefault();
        handle.focus({ preventScroll: true });
        handle.setPointerCapture(event.pointerId);
        this.pinPosition();
        const rect = element.getBoundingClientRect();
        this.resizeGesture = {
            pointerId: event.pointerId,
            direction,
            startX: event.clientX,
            startY: event.clientY,
            startWidth: rect.width,
            startHeight: rect.height,
            startLeft: rect.left,
            startTop: rect.top,
            handle,
        };
        this.resizing.set(true);
    }

    resize(event: PointerEvent): void {
        const gesture = this.resizeGesture;
        if (!gesture || gesture.pointerId !== event.pointerId) {
            return;
        }
        const deltaX = event.clientX - gesture.startX;
        const deltaY = event.clientY - gesture.startY;
        const nextWidth =
            gesture.direction === "south"
                ? gesture.startWidth
                : gesture.startWidth + deltaX;
        const nextHeight =
            gesture.direction === "east"
                ? gesture.startHeight
                : gesture.startHeight + deltaY;
        const clamped = this.clampSize(nextWidth, nextHeight, {
            left: gesture.startLeft,
            top: gesture.startTop,
        });
        this.host.width.set(clamped.width);
        this.host.height.set(clamped.height);
    }

    endResize(event: PointerEvent): void {
        const gesture = this.resizeGesture;
        if (!gesture || gesture.pointerId !== event.pointerId) {
            return;
        }
        if (
            gesture.handle.isConnected &&
            gesture.handle.hasPointerCapture(event.pointerId)
        ) {
            gesture.handle.releasePointerCapture(event.pointerId);
        }
        this.resizeGesture = null;
        this.resizing.set(false);
        this.emitResized();
    }

    resizeKeydown(payload: DsDialogResizeKeyEvent): void {
        const { event, direction } = payload;
        if (!this.host.canResize()) {
            return;
        }
        const element = this.host.dialogElement();
        if (!element) {
            return;
        }
        this.pinPosition();
        const rect = element.getBoundingClientRect();
        const next = keyboardResizeSize(
            event.key,
            event.shiftKey,
            this.host.width() ?? Math.round(rect.width),
            this.host.height() ?? Math.round(rect.height),
            direction !== "south",
            direction !== "east",
            this.host.minWidth(),
            this.host.minHeight(),
            this.host.maxViewportWidth(),
            this.host.maxViewportHeight(),
        );
        if (!next) {
            return;
        }
        event.preventDefault();
        const clamped = this.clampSize(next.width, next.height);
        if (
            clamped.width === this.host.width() &&
            clamped.height === this.host.height()
        ) {
            return;
        }
        this.host.width.set(clamped.width);
        this.host.height.set(clamped.height);
        this.emitResized();
    }

    cancelResize(): void {
        const gesture = this.resizeGesture;
        if (
            gesture?.handle.isConnected &&
            gesture.handle.hasPointerCapture(gesture.pointerId)
        ) {
            gesture.handle.releasePointerCapture(gesture.pointerId);
        }
        this.resizeGesture = null;
        this.resizing.set(false);
    }

    cancelMove(): void {
        const gesture = this.moveGesture;
        const element = this.host.dialogElement();
        if (
            gesture &&
            element?.isConnected &&
            element.hasPointerCapture(gesture.pointerId)
        ) {
            element.releasePointerCapture(gesture.pointerId);
        }
        this.moveGesture = null;
        this.moving.set(false);
    }

    reset(): void {
        this.cancelResize();
        this.cancelMove();
    }

    private pinPosition(): void {
        if (this.host.position()) {
            return;
        }
        const element = this.host.dialogElement();
        if (!element) {
            return;
        }
        const pinned = pinnedDialogGeometry(
            element.getBoundingClientRect(),
            this.host.width(),
            this.host.height(),
        );
        this.host.position.set(pinned.position);
        this.host.width.set(pinned.width);
        this.host.height.set(pinned.height);
    }

    private clampSize(
        width: number,
        height: number,
        position?: DsDialogPosition,
    ): DsDialogSize {
        return clampDialogSize(
            width,
            height,
            this.host.minWidth(),
            this.host.minHeight(),
            this.host.viewport(),
            position ?? this.host.position(),
        );
    }

    private emitResized(): void {
        const width = this.host.width();
        const height = this.host.height();
        if (width === undefined || height === undefined) {
            return;
        }
        this.host.resized({ width, height });
    }
}
