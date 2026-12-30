import { TemplateRef } from "@angular/core";
import {
    DsOverlayPlacement,
    DsOverlayRef,
    DsOverlayService,
} from "@design-system/overlays";

export interface DsTreeSelectOverlayOptions {
    readonly template: TemplateRef<unknown>;
    readonly anchor: HTMLElement;
    readonly placement: DsOverlayPlacement;
    readonly density: string | undefined;
    readonly onOpened: () => void;
    readonly onClosed: () => void;
}

export class DsTreeSelectOverlay {
    private ref: DsOverlayRef | null = null;

    constructor(private readonly overlayService: DsOverlayService) {}

    get isOpen(): boolean {
        return this.ref !== null;
    }

    open(options: DsTreeSelectOverlayOptions): void {
        let ref: DsOverlayRef | null = null;
        ref = this.overlayService.openTemplate({
            template: options.template,
            anchor: options.anchor,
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
            density: options.density,
            onClose: () => {
                if (this.ref !== ref) {
                    return;
                }
                this.ref = null;
                options.onClosed();
            },
        });
        this.ref = ref;
        options.onOpened();
    }

    close(reason: string): void {
        this.ref?.close(reason);
    }

    destroy(): void {
        this.close("destroy");
        this.ref = null;
    }
}
