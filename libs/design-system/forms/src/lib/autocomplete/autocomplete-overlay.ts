import type { TemplateRef } from "@angular/core";
import type { DsSize } from "@design-system/tokens";
import {
    DsOverlayPlacement,
    DsOverlayRef,
    DsOverlayService,
} from "@design-system/overlays";

export interface DsAutocompleteOverlayOptions {
    readonly placement: DsOverlayPlacement;
    readonly size?: DsSize;
    readonly onClosed: () => void;
}

export class DsAutocompleteOverlay {
    private ref: DsOverlayRef | null = null;

    constructor(private readonly overlayService: DsOverlayService) {}

    get active(): boolean {
        return this.ref !== null;
    }

    open(
        template: TemplateRef<unknown>,
        anchor: HTMLElement,
        options: DsAutocompleteOverlayOptions,
    ): boolean {
        if (this.ref) {
            return false;
        }
        let ref: DsOverlayRef | null = null;
        ref = this.overlayService.openTemplate({
            template,
            anchor,
            placement: options.placement,
            matchAnchorWidth: true,
            modal: false,
            interactive: true,
            lockScroll: false,
            trapFocus: false,
            focusOnOpen: false,
            restoreFocus: false,
            closeOnEscape: true,
            closeOnOutsidePointer: true,
            density: options.size,
            onClose: () => {
                if (this.ref !== ref) {
                    return;
                }
                this.ref = null;
                options.onClosed();
            },
        });
        this.ref = ref;
        return true;
    }

    close(reason: string): void {
        this.ref?.close(reason);
    }

    destroy(): void {
        this.ref?.close("programmatic");
        this.ref = null;
    }
}
