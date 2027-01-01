import {
    DestroyRef,
    Directive,
    ElementRef,
    inject,
    input,
    signal,
} from "@angular/core";
import {
    DsOverlayPlacement,
    DsOverlayRef,
    DsOverlayService,
} from "../overlay/overlay";
import { DsTooltipPanel } from "./tooltip-panel";

export type DsTooltipPosition = DsOverlayPlacement;

let nextTooltipId = 0;

/** Attribute directive that shows a short text tooltip for its host. */
@Directive({
    selector: "[dsTooltip]",
    host: {
        "(pointerenter)": "onPointerEnter($event)",
        "(pointerleave)": "onPointerLeave($event)",
        "(pointerdown)": "hideNow()",
        "(focusin)": "onFocusIn()",
        "(focusout)": "onFocusOut()",
        "[attr.aria-describedby]": "isOpen() ? tooltipId : null",
    },
})
export class DsTooltip {
    private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
    private readonly overlay = inject(DsOverlayService);
    private readonly fallbackId = `ds-tooltip-${++nextTooltipId}`;
    private readonly hovered = signal(false);
    private readonly focused = signal(false);
    private showTimer: ReturnType<typeof setTimeout> | null = null;
    private hideTimer: ReturnType<typeof setTimeout> | null = null;
    private overlayRef: DsOverlayRef | null = null;

    /** Tooltip text shown on hover or focus; no tooltip appears when empty. */
    readonly tooltip = input<string>("", { alias: "dsTooltip" });
    /** Preferred tooltip placement; default top. */
    readonly placement = input<DsTooltipPosition>("top", {
        alias: "dsTooltipPlacement",
    });
    /** Prevents showing the tooltip. */
    readonly disabled = input<boolean>(false, { alias: "dsTooltipDisabled" });
    /** Delay in milliseconds before showing the tooltip. */
    readonly showDelay = input<number>(200, { alias: "dsTooltipShowDelay" });
    /** Delay in milliseconds before hiding the tooltip. */
    readonly hideDelay = input<number>(100, { alias: "dsTooltipHideDelay" });

    protected readonly isOpen = signal(false);
    protected readonly tooltipId = this.fallbackId;

    constructor() {
        inject(DestroyRef).onDestroy(() => {
            this.clearTimers();
            this.overlayRef?.close();
            this.overlayRef = null;
        });
    }

    protected onPointerEnter(event: PointerEvent): void {
        if (event.pointerType === "touch") {
            return;
        }
        this.hovered.set(true);
        this.scheduleShow();
    }

    protected onPointerLeave(event: PointerEvent): void {
        if (event.pointerType === "touch") {
            return;
        }
        this.hovered.set(false);
        if (!this.focused()) {
            this.scheduleHide();
        }
    }

    protected onFocusIn(): void {
        this.focused.set(true);
        this.scheduleShow();
    }

    protected onFocusOut(): void {
        this.focused.set(false);
        if (!this.hovered()) {
            this.scheduleHide();
        }
    }

    protected hideNow(): void {
        this.clearTimers();
        if (this.overlayRef) {
            this.overlayRef.close();
            this.overlayRef = null;
        }
    }

    private scheduleShow(): void {
        if (this.disabled() || !this.tooltip()) {
            return;
        }
        this.clearHideTimer();
        if (this.overlayRef) {
            return;
        }
        this.clearShowTimer();
        this.showTimer = setTimeout(() => this.show(), this.showDelay());
    }

    private scheduleHide(): void {
        this.clearShowTimer();
        if (!this.overlayRef) {
            return;
        }
        this.clearHideTimer();
        this.hideTimer = setTimeout(() => this.hideNow(), this.hideDelay());
    }

    private show(): void {
        if (this.disabled() || !this.tooltip() || this.overlayRef) {
            return;
        }
        const text = this.tooltip();
        const placement = this.placement();
        this.isOpen.set(true);
        this.overlayRef = this.overlay.openComponent({
            component: DsTooltipPanel,
            inputs: {
                text,
                id: this.tooltipId,
                position: placement,
            },
            anchor: this.host.nativeElement,
            placement,
            interactive: false,
            closeOnEscape: true,
            closeOnOutsidePointer: true,
            focusOnOpen: false,
            restoreFocus: false,
            onClose: () => {
                this.overlayRef = null;
                this.isOpen.set(false);
            },
        });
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
