import { DOCUMENT } from "@angular/common";
import {
    Component,
    DestroyRef,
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
import { DsMediaQueryService } from "@design-system/ui";
import { DsOverlayRef, DsOverlayService } from "../overlay/overlay";
import { DsDialogHeader } from "./components/dialog-header/dialog-header";
import { DsDialogResizeHandles } from "./components/dialog-resize-handles/dialog-resize-handles";
import { DsDialogFooter, DsDialogHeaderAction } from "./dialog.directives";
import { DsDialogInteraction } from "./dialog-interaction";
import { DsDialogMetrics } from "./dialog-metrics";
import {
    DsDialogDismissReason,
    DsDialogPosition,
    DsDialogRole,
    DsDialogSize,
} from "./dialog.types";
import {
    DEFAULT_MIN_HEIGHT,
    DEFAULT_MIN_WIDTH,
    VIEWPORT_MARGIN,
    normalizeDimension,
} from "./utils/dialog.utils";

export type {
    DsDialogDismissReason,
    DsDialogPosition,
    DsDialogRole,
    DsDialogSize,
} from "./dialog.types";
export { DsDialogFooter, DsDialogHeaderAction } from "./dialog.directives";

let nextDialogId = 0;

/** Modal dialog with resizable, maximizable, movable, frameless, and fill modes. */
@Component({
    selector: "ds-dialog",
    imports: [DsDialogHeader, DsDialogResizeHandles],
    templateUrl: "./dialog.html",
    styleUrl: "./dialog.scss",
    host: {
        "[attr.data-ds-density]": "size() ?? null",
    },
})
export class DsDialog {
    private readonly overlayService = inject(DsOverlayService);
    private readonly mediaQueries = inject(DsMediaQueryService);
    private readonly templateRef =
        viewChild<TemplateRef<unknown>>("overlayTemplate");
    private readonly fallbackId = `ds-dialog-${++nextDialogId}`;
    private readonly metrics = new DsDialogMetrics(inject(DOCUMENT));
    private overlayRef: DsOverlayRef | null = null;
    private destroyed = false;

    /** Open state; supports two-way binding. */
    readonly open = model<boolean>(false);
    /** Optional heading; accessible name via aria-labelledby. */
    readonly heading = input<string | undefined>(undefined);
    /** Optional description linked with aria-describedby. */
    readonly description = input<string | undefined>(undefined);
    /** Sets density for the host and overlay; inherits when omitted. */
    readonly size = input<DsSize | undefined>(undefined);
    /** Optional CSS max-width applied through the dialog max width custom property. */
    readonly maxWidth = input<string | undefined>(undefined);
    /** Dialog role; default dialog. */
    readonly role = input<DsDialogRole>("dialog");
    /** Renders the header close button. */
    readonly showClose = input<boolean>(true);
    /** Close button accessible label; default Close dialog. */
    readonly closeLabel = input<string>("Close dialog");
    /** Whether the backdrop dismisses the dialog. */
    readonly closeOnBackdrop = input<boolean>(true);
    /** Passed as the overlay close on Escape option. */
    readonly closeOnEscape = input<boolean>(true);
    /** Fallback name without heading; template default Dialog. */
    readonly ariaLabel = input<string | undefined>(undefined);
    /** Shows resize handles above the small breakpoint. */
    readonly resizable = input<boolean>(false);
    /** Shows the header maximize toggle above the small breakpoint. */
    readonly maximizable = input<boolean>(false);
    /** Optional initial width in pixels; ignored below the small breakpoint. */
    readonly initialWidth = input<number | undefined>(undefined);
    /** Optional initial height in pixels; ignored below the small breakpoint. */
    readonly initialHeight = input<number | undefined>(undefined);
    /** Minimum width during resize. */
    readonly minWidth = input<number>(DEFAULT_MIN_WIDTH);
    /** Minimum height during resize. */
    readonly minHeight = input<number>(DEFAULT_MIN_HEIGHT);
    /** Removes body padding and scroll so embedded content provides its own scrolling. */
    readonly fill = input<boolean>(false);
    /** Hides the built-in header and surface chrome. */
    readonly frameless = input<boolean>(false);
    /** Drag from a host move handle above the small breakpoint. */
    readonly movable = input<boolean>(false);
    /** Optional guard for user closes; return false keeps it open. */
    readonly beforeClose = input<
        ((reason: DsDialogDismissReason) => boolean) | undefined
    >(undefined);
    /** Accessible label for the maximize button. */
    readonly maximizeLabel = input<string>("Maximize dialog");
    /** Accessible label for the restore button. */
    readonly restoreLabel = input<string>("Restore dialog");
    /** Accessible label for the east resize separator. */
    readonly resizeWidthLabel = input<string>("Resize dialog width");
    /** Accessible label for the south resize separator. */
    readonly resizeHeightLabel = input<string>("Resize dialog height");
    /** Accessible label for the corner resize separator. */
    readonly resizeCornerLabel = input<string>(
        "Resize dialog width and height",
    );
    /** Maximized state; expands to the safe viewport area and restores size; supports two-way binding. */
    readonly maximized = model<boolean>(false);

    readonly closed = output<void>();
    readonly dismissed = output<DsDialogDismissReason>();
    readonly resized = output<DsDialogSize>();

    protected readonly headingId = `${this.fallbackId}-heading`;
    protected readonly descriptionId = `${this.fallbackId}-description`;
    protected readonly footer = contentChild(DsDialogFooter);
    protected readonly headerAction = contentChild(DsDialogHeaderAction);

    protected readonly width = linkedSignal<
        number | undefined,
        number | undefined
    >({
        source: computed(() => normalizeDimension(this.initialWidth())),
        computation: (value) => value,
        debugName: "dialog.width",
    });
    protected readonly height = linkedSignal<
        number | undefined,
        number | undefined
    >({
        source: computed(() => normalizeDimension(this.initialHeight())),
        computation: (value) => value,
        debugName: "dialog.height",
    });
    private readonly positionState = signal<DsDialogPosition | null>(null, {
        debugName: "dialog.position",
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
                this.metrics.observedSize()?.width ??
                this.minWidth(),
        ),
    );
    protected readonly displayHeight = computed(() =>
        Math.round(
            this.appliedHeight() ??
                this.metrics.observedSize()?.height ??
                this.minHeight(),
        ),
    );
    protected readonly maxViewportWidth = computed(() =>
        Math.max(
            this.minWidth(),
            Math.max(0, this.metrics.viewportSize().width - VIEWPORT_MARGIN),
        ),
    );
    protected readonly maxViewportHeight = computed(() =>
        Math.max(
            this.minHeight(),
            Math.max(0, this.metrics.viewportSize().height - VIEWPORT_MARGIN),
        ),
    );
    protected readonly interaction = new DsDialogInteraction({
        dialogElement: () => this.dialogElement(),
        canMove: this.canMove,
        canResize: this.canResize,
        width: this.width,
        height: this.height,
        position: this.positionState,
        viewport: this.metrics.viewportSize,
        minWidth: this.minWidth,
        minHeight: this.minHeight,
        maxViewportWidth: this.maxViewportWidth,
        maxViewportHeight: this.maxViewportHeight,
        resized: (size) => this.resized.emit(size),
    });
    protected readonly resizing = this.interaction.resizing;
    protected readonly moving = this.interaction.moving;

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
            this.destroyed = true;
            this.metrics.detach();
            this.overlayRef?.close("programmatic");
            this.overlayRef = null;
        });
    }

    close(reason: DsDialogDismissReason = "programmatic"): void {
        this.overlayRef?.close(reason);
    }

    startMove(event: PointerEvent): void {
        this.interaction.startMove(event);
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
        this.interaction.cancelResize();
        this.interaction.cancelMove();
        this.positionState.set(null);
        this.maximized.update((value) => !value);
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
                if (this.destroyed) {
                    return;
                }
                this.interaction.cancelResize();
                this.interaction.cancelMove();
                this.metrics.detach();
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
        this.metrics.attach(this.dialogElement());
    }

    private dialogElement(): HTMLElement | null {
        return (
            this.overlayRef?.element.querySelector<HTMLElement>(".ds-dialog") ??
            null
        );
    }

    private allowClose(reason: DsDialogDismissReason): boolean {
        if (reason === "programmatic") {
            return true;
        }
        const guard = this.beforeClose();
        return guard ? guard(reason) : true;
    }

    private resetInteractionState(): void {
        this.positionState.set(null);
        this.metrics.observedSize.set(null);
        this.interaction.reset();
    }
}
