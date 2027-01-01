import { findInitialFocus, focusElement } from "./overlay-focus";
import { positionOverlay, readTokenPixels } from "./overlay-position";
import type { DsOverlayRef, ResolvedOverlayOptions } from "./overlay.types";

export class OverlayRefImpl implements DsOverlayRef {
    private closedState = false;
    private readonly cleanupCallbacks: Array<() => void> = [];
    private readonly previousFocus: HTMLElement | null;

    constructor(
        readonly element: HTMLElement,
        readonly options: ResolvedOverlayOptions,
        private readonly destroyView: () => void,
        private readonly release: (ref: OverlayRefImpl) => void,
    ) {
        const active = element.ownerDocument.activeElement;
        this.previousFocus = active instanceof HTMLElement ? active : null;
    }

    get closed(): boolean {
        return this.closedState;
    }

    addCleanup(cleanup: () => void): void {
        this.cleanupCallbacks.push(cleanup);
    }

    close(reason = "programmatic"): void {
        if (this.closedState) {
            return;
        }
        if (this.options.beforeClose && !this.options.beforeClose(reason)) {
            return;
        }
        this.closedState = true;
        for (const cleanup of this.cleanupCallbacks.reverse()) {
            cleanup();
        }
        this.cleanupCallbacks.length = 0;
        this.release(this);
        this.destroyView();
        this.element.remove();
        this.restoreFocus();
        this.options.onClose?.(reason);
    }

    updatePosition(): void {
        const anchor = this.options.anchor;
        if (!anchor || !anchor.isConnected) {
            return;
        }
        const offset =
            this.options.offset > 0
                ? this.options.offset
                : readTokenPixels(anchor, "--ds-space-2", 8);
        positionOverlay(
            this.element,
            anchor,
            this.options.placement,
            offset,
            this.options.matchAnchorWidth,
        );
    }

    focusInitial(): void {
        focusElement(findInitialFocus(this.element));
    }

    private restoreFocus(): void {
        if (!this.options.restoreFocus || !this.previousFocus?.isConnected) {
            return;
        }
        const active = this.element.ownerDocument.activeElement;
        if (
            active &&
            active !== this.element.ownerDocument.body &&
            !this.element.contains(active)
        ) {
            return;
        }
        focusElement(this.previousFocus);
    }
}
