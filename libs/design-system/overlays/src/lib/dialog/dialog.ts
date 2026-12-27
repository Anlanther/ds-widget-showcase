import { DOCUMENT } from "@angular/common";
import {
    Component,
    DestroyRef,
    Directive,
    ElementRef,
    TemplateRef,
    computed,
    contentChild,
    effect,
    inject,
    input,
    linkedSignal,
    model,
    output,
    signal,
    untracked,
    viewChild,
} from "@angular/core";
import { DsSize, dsBreakpointDownQuery } from "@design-system/tokens";
import {
    DsHeader,
    DsHeaderAction,
    DsIconButton,
    DsMediaQueryService,
} from "@design-system/ui";
import { DsOverlayRef, DsOverlayService } from "../overlay/overlay";

export type DsDialogRole = "dialog" | "alertdialog";
export type DsDialogDismissReason =
    "backdrop" | "close" | "escape" | "outside" | "programmatic";

export interface DsDialogSize {
    readonly width: number;
    readonly height: number;
}

export interface DsDialogPosition {
    readonly left: number;
    readonly top: number;
}

type DsDialogResizeDirection = "east" | "south" | "corner";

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

const DEFAULT_MIN_WIDTH = 320;
const DEFAULT_MIN_HEIGHT = 240;
const KEYBOARD_RESIZE_STEP = 16;
const VIEWPORT_MARGIN = 8;

@Directive({
    selector: "[dsDialogFooter]",
})
export class DsDialogFooter {}

@Directive({
    selector: "[dsDialogHeaderAction]",
})
export class DsDialogHeaderAction {}

let nextDialogId = 0;

function normalizeDimension(value: number | undefined): number | undefined {
    return typeof value === "number" && Number.isFinite(value) && value > 0
        ? Math.round(value)
        : undefined;
}

function clamp(value: number, minimum: number, maximum: number): number {
    if (maximum < minimum) {
        return minimum;
    }
    return Math.min(Math.max(value, minimum), maximum);
}

@Component({
    selector: "ds-dialog",
    imports: [DsHeader, DsHeaderAction, DsIconButton],
    templateUrl: "./dialog.html",
    styleUrl: "./dialog.scss",
    host: {
        "[attr.data-ds-density]": "size() ?? null",
    },
})
export class DsDialog {
    private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
    private readonly document = inject(DOCUMENT);
    private readonly overlayService = inject(DsOverlayService);
    private readonly mediaQueries = inject(DsMediaQueryService);
    private readonly templateRef =
        viewChild<TemplateRef<unknown>>("overlayTemplate");
    private readonly fallbackId = `ds-dialog-${++nextDialogId}`;
    private overlayRef: DsOverlayRef | null = null;
    private resizeObserver: ResizeObserver | null = null;
    private resizeGesture: DsDialogResizeGesture | null = null;
    private moveGesture: {
        pointerId: number;
        startX: number;
        startY: number;
        startLeft: number;
        startTop: number;
    } | null = null;
    private viewportListener: (() => void) | null = null;

    readonly open = model<boolean>(false);
    readonly heading = input<string | undefined>(undefined);
    readonly description = input<string | undefined>(undefined);
    readonly size = input<DsSize | undefined>(undefined);
    readonly maxWidth = input<string | undefined>(undefined);
    readonly role = input<DsDialogRole>("dialog");
    readonly showClose = input<boolean>(true);
    readonly closeLabel = input<string>("Close dialog");
    readonly closeOnBackdrop = input<boolean>(true);
    readonly closeOnEscape = input<boolean>(true);
    readonly ariaLabel = input<string | undefined>(undefined);
    readonly resizable = input<boolean>(false);
    readonly maximizable = input<boolean>(false);
    readonly initialWidth = input<number | undefined>(undefined);
    readonly initialHeight = input<number | undefined>(undefined);
    readonly minWidth = input<number>(DEFAULT_MIN_WIDTH);
    readonly minHeight = input<number>(DEFAULT_MIN_HEIGHT);
    readonly fill = input<boolean>(false);
    readonly frameless = input<boolean>(false);
    readonly movable = input<boolean>(false);
    readonly beforeClose = input<
        ((reason: DsDialogDismissReason) => boolean) | undefined
    >(undefined);
    readonly maximizeLabel = input<string>("Maximize dialog");
    readonly restoreLabel = input<string>("Restore dialog");
    readonly resizeWidthLabel = input<string>("Resize dialog width");
    readonly resizeHeightLabel = input<string>("Resize dialog height");
    readonly resizeCornerLabel = input<string>(
        "Resize dialog width and height",
    );
    readonly maximized = model<boolean>(false);

    readonly closed = output<void>();
    readonly dismissed = output<DsDialogDismissReason>();
    readonly resized = output<DsDialogSize>();

    protected readonly headingId = `${this.fallbackId}-heading`;
    protected readonly descriptionId = `${this.fallbackId}-description`;
    protected readonly footer = contentChild(DsDialogFooter);
    protected readonly headerAction = contentChild(DsDialogHeaderAction);

    private readonly initialWidthSource = computed(() =>
        normalizeDimension(this.initialWidth()),
    );
    private readonly initialHeightSource = computed(() =>
        normalizeDimension(this.initialHeight()),
    );
    protected readonly width = linkedSignal<
        number | undefined,
        number | undefined
    >({
        source: this.initialWidthSource,
        computation: (value) => value,
        debugName: "dialog.width",
    });
    protected readonly height = linkedSignal<
        number | undefined,
        number | undefined
    >({
        source: this.initialHeightSource,
        computation: (value) => value,
        debugName: "dialog.height",
    });
    private readonly positionState = signal<DsDialogPosition | null>(null, {
        debugName: "dialog.position",
    });
    private readonly observedSize = signal<DsDialogSize | null>(null, {
        debugName: "dialog.observedSize",
    });
    private readonly viewportSize = signal<DsDialogSize>(
        { width: 0, height: 0 },
        { debugName: "dialog.viewportSize" },
    );
    protected readonly resizing = signal(false, {
        debugName: "dialog.resizing",
    });
    protected readonly moving = signal(false, {
        debugName: "dialog.moving",
    });
    protected readonly compact = this.mediaQueries.matches(
        dsBreakpointDownQuery("sm"),
    );
    protected readonly canResize = computed(
        () => this.resizable() && !this.compact() && !this.maximized(),
        { debugName: "dialog.canResize" },
    );
    protected readonly canMove = computed(
        () => this.movable() && !this.compact() && !this.maximized(),
        { debugName: "dialog.canMove" },
    );
    protected readonly canMaximize = computed(
        () => this.maximizable() && !this.compact(),
        { debugName: "dialog.canMaximize" },
    );
    protected readonly appliedWidth = computed(() => {
        if (this.compact() || this.maximized()) {
            return undefined;
        }
        return this.width();
    });
    protected readonly appliedHeight = computed(() => {
        if (this.compact() || this.maximized()) {
            return undefined;
        }
        return this.height();
    });
    protected readonly appliedPosition = computed(() => {
        if (this.compact() || this.maximized()) {
            return null;
        }
        return this.positionState();
    });
    protected readonly displayWidth = computed(() =>
        Math.round(
            this.appliedWidth() ??
                this.observedSize()?.width ??
                this.minWidth(),
        ),
    );
    protected readonly displayHeight = computed(() =>
        Math.round(
            this.appliedHeight() ??
                this.observedSize()?.height ??
                this.minHeight(),
        ),
    );
    protected readonly maxViewportWidth = computed(() =>
        Math.max(
            this.minWidth(),
            Math.max(0, this.viewportSize().width - VIEWPORT_MARGIN),
        ),
    );
    protected readonly maxViewportHeight = computed(() =>
        Math.max(
            this.minHeight(),
            Math.max(0, this.viewportSize().height - VIEWPORT_MARGIN),
        ),
    );
    protected readonly maximizeButtonLabel = computed(
        () => (this.maximized() ? this.restoreLabel() : this.maximizeLabel()),
        { debugName: "dialog.maximizeButtonLabel" },
    );
    protected readonly maximizeButtonIcon = computed(
        () => (this.maximized() ? "minimize" : "maximize"),
        { debugName: "dialog.maximizeButtonIcon" },
    );

    constructor() {
        effect(() => {
            const open = this.open();
            const template = this.templateRef();
            if (open && template && !this.overlayRef) {
                untracked(() => this.resetInteractionState());
                this.show(template);
            } else if (!open && this.overlayRef) {
                this.overlayRef.close("programmatic");
            }
        });

        inject(DestroyRef).onDestroy(() => {
            this.detachObservers();
            this.overlayRef?.close("programmatic");
            this.overlayRef = null;
        });
    }

    close(reason: DsDialogDismissReason = "programmatic"): void {
        this.overlayRef?.close(reason);
    }

    startMove(event: PointerEvent): void {
        if (!this.canMove() || event.button !== 0 || !event.isPrimary) {
            return;
        }
        const element = this.dialogElement();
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

    protected onMoveMove(event: PointerEvent): void {
        const gesture = this.moveGesture;
        if (!gesture || gesture.pointerId !== event.pointerId) {
            return;
        }
        const element = this.dialogElement();
        if (!element) {
            return;
        }
        const rect = element.getBoundingClientRect();
        const left = gesture.startLeft + (event.clientX - gesture.startX);
        const top = gesture.startTop + (event.clientY - gesture.startY);
        this.positionState.set(
            this.clampPosition(left, top, rect.width, rect.height),
        );
    }

    protected onMoveEnd(event: PointerEvent): void {
        const gesture = this.moveGesture;
        if (!gesture || gesture.pointerId !== event.pointerId) {
            return;
        }
        const element = this.dialogElement();
        if (
            element?.isConnected &&
            element.hasPointerCapture(event.pointerId)
        ) {
            element.releasePointerCapture(event.pointerId);
        }
        this.moveGesture = null;
        this.moving.set(false);
    }

    protected onBackdropClick(): void {
        if (this.closeOnBackdrop()) {
            this.close("backdrop");
        }
    }

    protected onMaximizeToggle(): void {
        if (!this.canMaximize()) {
            return;
        }
        this.cancelResize();
        this.cancelMove();
        this.positionState.set(null);
        this.maximized.update((value) => !value);
    }

    protected onResizeStart(
        event: PointerEvent,
        direction: DsDialogResizeDirection,
    ): void {
        if (!this.canResize() || event.button !== 0 || !event.isPrimary) {
            return;
        }
        const handle = event.currentTarget;
        const element = this.dialogElement();
        if (!(handle instanceof HTMLElement) || !element) {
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

    protected onResizeMove(event: PointerEvent): void {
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
        this.width.set(clamped.width);
        this.height.set(clamped.height);
    }

    protected onResizeEnd(event: PointerEvent): void {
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

    protected onResizeKeydown(
        event: KeyboardEvent,
        direction: DsDialogResizeDirection,
    ): void {
        if (!this.canResize()) {
            return;
        }
        const element = this.dialogElement();
        if (!element) {
            return;
        }
        const canAdjustWidth = direction !== "south";
        const canAdjustHeight = direction !== "east";
        const step = event.shiftKey
            ? KEYBOARD_RESIZE_STEP * 3
            : KEYBOARD_RESIZE_STEP;
        this.pinPosition();
        const rect = element.getBoundingClientRect();
        let nextWidth = this.width() ?? Math.round(rect.width);
        let nextHeight = this.height() ?? Math.round(rect.height);
        switch (event.key) {
            case "ArrowLeft":
                if (!canAdjustWidth) {
                    return;
                }
                nextWidth -= step;
                break;
            case "ArrowRight":
                if (!canAdjustWidth) {
                    return;
                }
                nextWidth += step;
                break;
            case "ArrowUp":
                if (!canAdjustHeight) {
                    return;
                }
                nextHeight -= step;
                break;
            case "ArrowDown":
                if (!canAdjustHeight) {
                    return;
                }
                nextHeight += step;
                break;
            case "Home":
                if (canAdjustWidth) {
                    nextWidth = this.minWidth();
                }
                if (canAdjustHeight) {
                    nextHeight = this.minHeight();
                }
                break;
            case "End":
                if (canAdjustWidth) {
                    nextWidth = this.maxViewportWidth();
                }
                if (canAdjustHeight) {
                    nextHeight = this.maxViewportHeight();
                }
                break;
            default:
                return;
        }
        event.preventDefault();
        const clamped = this.clampSize(nextWidth, nextHeight);
        if (
            clamped.width === this.width() &&
            clamped.height === this.height()
        ) {
            return;
        }
        this.width.set(clamped.width);
        this.height.set(clamped.height);
        this.emitResized();
    }

    private show(template: TemplateRef<unknown>): void {
        let ref: DsOverlayRef | null = null;
        ref = this.overlayService.openTemplate({
            template,
            modal: true,
            zIndex: "modal",
            closeOnEscape: this.closeOnEscape(),
            closeOnOutsidePointer: false,
            density: this.size() ?? undefined,
            beforeClose: (reason) =>
                this.allowClose(reason as DsDialogDismissReason),
            onClose: (reason) => {
                if (this.overlayRef !== ref) {
                    return;
                }
                this.overlayRef = null;
                this.cancelResize();
                this.cancelMove();
                this.detachObservers();
                untracked(() => {
                    this.resetInteractionState();
                    if (this.maximized()) {
                        this.maximized.set(false);
                    }
                });
                if (this.open()) {
                    this.open.set(false);
                }
                this.dismissed.emit(reason as DsDialogDismissReason);
                this.closed.emit();
            },
        });
        this.overlayRef = ref;
        this.attachObservers();
    }

    private attachObservers(): void {
        const element = this.dialogElement();
        if (element && typeof ResizeObserver !== "undefined") {
            this.resizeObserver = new ResizeObserver(() => {
                this.measureDialog(element);
            });
            this.resizeObserver.observe(element);
            this.measureDialog(element);
        }
        const view = this.document.defaultView;
        if (view) {
            const update = (): void => this.updateViewportSize();
            this.viewportListener = update;
            view.addEventListener("resize", update);
        }
        this.updateViewportSize();
    }

    private detachObservers(): void {
        this.resizeObserver?.disconnect();
        this.resizeObserver = null;
        const view = this.document.defaultView;
        if (view && this.viewportListener) {
            view.removeEventListener("resize", this.viewportListener);
        }
        this.viewportListener = null;
    }

    private measureDialog(element: HTMLElement): void {
        const rect = element.getBoundingClientRect();
        this.observedSize.set({
            width: Math.round(rect.width),
            height: Math.round(rect.height),
        });
    }

    private updateViewportSize(): void {
        const view = this.document.defaultView;
        const width =
            view?.innerWidth ?? this.document.documentElement.clientWidth;
        const height =
            view?.innerHeight ?? this.document.documentElement.clientHeight;
        this.viewportSize.set({ width, height });
    }

    private dialogElement(): HTMLElement | null {
        return (
            this.overlayRef?.element.querySelector<HTMLElement>(".ds-dialog") ??
            null
        );
    }

    private pinPosition(): void {
        if (this.positionState()) {
            return;
        }
        const rect = this.dialogElement()?.getBoundingClientRect();
        if (!rect) {
            return;
        }
        const width = Math.round(rect.width);
        const height = Math.round(rect.height);
        this.positionState.set({
            left: Math.round(rect.left),
            top: Math.round(rect.top),
        });
        if (this.width() === undefined) {
            this.width.set(width);
        }
        if (this.height() === undefined) {
            this.height.set(height);
        }
    }

    private clampPosition(
        left: number,
        top: number,
        width: number,
        height: number,
    ): DsDialogPosition {
        const viewport = this.viewportSize();
        const maxLeft = Math.max(0, viewport.width - width);
        const maxTop = Math.max(0, viewport.height - height);
        return {
            left: Math.round(clamp(left, 0, maxLeft)),
            top: Math.round(clamp(top, 0, maxTop)),
        };
    }

    private clampSize(
        width: number,
        height: number,
        position?: DsDialogPosition,
    ): DsDialogSize {
        const origin = position ?? this.positionState() ?? { left: 0, top: 0 };
        const viewport = this.viewportSize();
        const maxWidth =
            viewport.width > 0
                ? Math.max(
                      this.minWidth(),
                      viewport.width - origin.left - VIEWPORT_MARGIN,
                  )
                : Number.POSITIVE_INFINITY;
        const maxHeight =
            viewport.height > 0
                ? Math.max(
                      this.minHeight(),
                      viewport.height - origin.top - VIEWPORT_MARGIN,
                  )
                : Number.POSITIVE_INFINITY;
        return {
            width: Math.round(clamp(width, this.minWidth(), maxWidth)),
            height: Math.round(clamp(height, this.minHeight(), maxHeight)),
        };
    }

    private emitResized(): void {
        const width = this.width();
        const height = this.height();
        if (width === undefined || height === undefined) {
            return;
        }
        this.resized.emit({ width, height });
    }

    private allowClose(reason: DsDialogDismissReason): boolean {
        if (reason === "programmatic") {
            return true;
        }
        const guard = this.beforeClose();
        return guard ? guard(reason) : true;
    }

    private cancelResize(): void {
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

    private cancelMove(): void {
        const gesture = this.moveGesture;
        const element = this.dialogElement();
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

    private resetInteractionState(): void {
        this.positionState.set(null);
        this.observedSize.set(null);
        this.resizing.set(false);
        this.resizeGesture = null;
        this.moving.set(false);
        this.moveGesture = null;
    }
}
