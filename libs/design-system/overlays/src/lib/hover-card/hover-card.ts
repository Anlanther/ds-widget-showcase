import {
    DestroyRef,
    Directive,
    ElementRef,
    TemplateRef,
    inject,
    input,
    output,
    signal,
} from "@angular/core";
import { DsMediaQueryService } from "@design-system/ui";
import {
    DsOverlayPlacement,
    DsOverlayRef,
    DsOverlayService,
} from "../overlay/overlay";
import { DsHoverCardPanel } from "./hover-card-panel";

export type DsHoverCardPlacement = DsOverlayPlacement;

let nextHoverCardId = 0;

/** Attribute directive that opens a rich interactive preview panel for its host. */
@Directive({
    selector: "[dsHoverCard]",
    exportAs: "dsHoverCard",
    host: {
        "[attr.aria-haspopup]": "'dialog'",
        "[attr.aria-expanded]": "isOpen() ? 'true' : 'false'",
        "[attr.aria-controls]": "isOpen() ? panelId : null",
        "(pointerenter)": "onPointerEnter($event)",
        "(pointerleave)": "onPointerLeave($event)",
        "(focusin)": "onFocusIn()",
        "(focusout)": "onFocusOut()",
    },
})
export class DsHoverCard {
    private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
    private readonly overlay = inject(DsOverlayService);
    private readonly mediaQueries = inject(DsMediaQueryService);
    private readonly coarsePointer =
        this.mediaQueries.matches("(pointer: coarse)");
    private readonly openState = signal(false);
    private hovered = false;
    private focused = false;
    private panelHovered = false;
    private panelFocused = false;
    private pinned = false;
    private showTimer: ReturnType<typeof setTimeout> | null = null;
    private hideTimer: ReturnType<typeof setTimeout> | null = null;
    private overlayRef: DsOverlayRef | null = null;
    private panelCleanup: (() => void) | null = null;

    readonly panelId = `ds-hover-card-${++nextHoverCardId}`;
    readonly isOpen = this.openState.asReadonly();

    /** Required preview template opened on hover or focus. */
    readonly template = input.required<TemplateRef<unknown>>({
        alias: "dsHoverCard",
    });
    /** Optional implicit template context. */
    readonly context = input<unknown>(undefined, {
        alias: "dsHoverCardContext",
    });
    /** Preferred preview placement; default top. */
    readonly placement = input<DsHoverCardPlacement>("top", {
        alias: "dsHoverCardPlacement",
    });
    /** Delay in milliseconds before showing the panel. */
    readonly showDelay = input<number>(200, {
        alias: "dsHoverCardShowDelay",
    });
    /** Delay in milliseconds before hiding the panel. */
    readonly hideDelay = input<number>(120, {
        alias: "dsHoverCardHideDelay",
    });
    /** Keeps the panel open after pointer leave or blur until dismissed. */
    readonly linger = input<boolean>(false, { alias: "dsHoverCardLinger" });
    /** Prevents opening the preview. */
    readonly disabled = input<boolean>(false, {
        alias: "dsHoverCardDisabled",
    });
    /** Allows pointer interaction with the panel. */
    readonly interactive = input<boolean>(true, {
        alias: "dsHoverCardInteractive",
    });
    /** Accessible dialog name for the preview panel. */
    readonly panelLabel = input<string>("Preview", {
        alias: "dsHoverCardLabel",
    });
    /** Optional CSS width for the panel. */
    readonly width = input<string | undefined>(undefined, {
        alias: "dsHoverCardWidth",
    });
    /** Optional CSS max-height for the panel. */
    readonly maxHeight = input<string | undefined>(undefined, {
        alias: "dsHoverCardMaxHeight",
    });

    readonly opened = output<void>();
    readonly closed = output<void>();

    constructor() {
        inject(DestroyRef).onDestroy(() => {
            this.clearTimers();
            this.closePreview("destroy");
        });
    }

    openPreview(pinned = false): void {
        if (this.disabled()) {
            return;
        }
        this.clearHideTimer();
        if (pinned) {
            this.pinned = true;
        }
        if (!this.overlayRef) {
            this.show();
        }
    }

    closePreview(reason = "programmatic"): void {
        this.clearTimers();
        this.pinned = false;
        if (this.overlayRef) {
            this.overlayRef.close(reason);
            this.overlayRef = null;
        } else {
            this.openState.set(false);
        }
    }

    protected onPointerEnter(event: PointerEvent): void {
        if (event.pointerType === "touch" || this.disabled()) {
            return;
        }
        this.hovered = true;
        this.clearHideTimer();
        this.scheduleShow();
    }

    protected onPointerLeave(event: PointerEvent): void {
        if (event.pointerType === "touch") {
            return;
        }
        this.hovered = false;
        this.maybeHide();
    }

    protected onFocusIn(): void {
        if (this.coarsePointer() || this.disabled()) {
            return;
        }
        this.focused = true;
        this.clearHideTimer();
        this.scheduleShow();
    }

    protected onFocusOut(): void {
        if (this.coarsePointer()) {
            return;
        }
        this.focused = false;
        this.maybeHide();
    }

    private scheduleShow(): void {
        if (this.disabled() || this.overlayRef || this.showTimer !== null) {
            return;
        }
        this.showTimer = setTimeout(
            () => {
                this.showTimer = null;
                if (this.disabled() || this.overlayRef) {
                    return;
                }
                if (!this.hovered && !this.focused) {
                    return;
                }
                this.show();
            },
            Math.max(0, this.showDelay()),
        );
    }

    private maybeHide(): void {
        this.clearShowTimer();
        if (!this.overlayRef) {
            return;
        }
        if (
            this.hovered ||
            this.focused ||
            this.panelHovered ||
            this.panelFocused ||
            this.pinned ||
            this.linger()
        ) {
            return;
        }
        this.scheduleHide();
    }

    private scheduleHide(): void {
        if (this.overlayRef === null || this.hideTimer !== null) {
            return;
        }
        this.hideTimer = setTimeout(
            () => {
                this.hideTimer = null;
                if (
                    this.hovered ||
                    this.focused ||
                    this.panelHovered ||
                    this.panelFocused ||
                    this.pinned ||
                    this.linger()
                ) {
                    return;
                }
                this.closePreview("blur");
            },
            Math.max(0, this.hideDelay()),
        );
    }

    private show(): void {
        if (this.disabled() || this.overlayRef) {
            return;
        }
        const template = this.template();
        if (!template) {
            return;
        }
        let ref: DsOverlayRef | null = null;
        ref = this.overlay.openComponent({
            component: DsHoverCardPanel,
            inputs: {
                template,
                context: this.context(),
                panelId: this.panelId,
                label: this.panelLabel(),
                width: this.width(),
                maxHeight: this.maxHeight(),
            },
            anchor: this.host.nativeElement,
            placement: this.placement(),
            interactive: this.interactive(),
            closeOnEscape: true,
            closeOnOutsidePointer: true,
            focusOnOpen: false,
            trapFocus: false,
            restoreFocus: false,
            zIndex: "dropdown",
            onClose: () => {
                if (this.overlayRef !== ref) {
                    return;
                }
                this.overlayRef = null;
                this.openState.set(false);
                this.pinned = false;
                this.panelHovered = false;
                this.panelFocused = false;
                this.clearTimers();
                this.detachPanelListeners();
                this.closed.emit();
            },
        });
        this.overlayRef = ref;
        this.openState.set(true);
        this.attachPanelListeners(ref.element);
        this.opened.emit();
    }

    private attachPanelListeners(element: HTMLElement): void {
        const onPointerEnter = (): void => {
            this.clearHideTimer();
            this.panelHovered = true;
        };
        const onPointerLeave = (): void => {
            this.panelHovered = false;
            this.maybeHide();
        };
        const onFocusIn = (): void => {
            this.clearHideTimer();
            this.panelFocused = true;
        };
        const onFocusOut = (): void => {
            this.panelFocused = false;
            this.maybeHide();
        };
        element.addEventListener("pointerenter", onPointerEnter);
        element.addEventListener("pointerleave", onPointerLeave);
        element.addEventListener("focusin", onFocusIn);
        element.addEventListener("focusout", onFocusOut);
        this.panelCleanup = () => {
            element.removeEventListener("pointerenter", onPointerEnter);
            element.removeEventListener("pointerleave", onPointerLeave);
            element.removeEventListener("focusin", onFocusIn);
            element.removeEventListener("focusout", onFocusOut);
        };
    }

    private detachPanelListeners(): void {
        this.panelCleanup?.();
        this.panelCleanup = null;
    }

    private clearTimers(): void {
        this.clearShowTimer();
        this.clearHideTimer();
    }

    private clearShowTimer(): void {
        if (this.showTimer !== null) {
            clearTimeout(this.showTimer);
            this.showTimer = null;
        }
    }

    private clearHideTimer(): void {
        if (this.hideTimer !== null) {
            clearTimeout(this.hideTimer);
            this.hideTimer = null;
        }
    }
}
