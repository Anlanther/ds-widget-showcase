import { ComponentRef, TemplateRef, Type } from "@angular/core";

export type DsOverlayPlacement =
    | "top"
    | "top-start"
    | "top-end"
    | "bottom"
    | "bottom-start"
    | "bottom-end"
    | "left"
    | "left-start"
    | "left-end"
    | "right"
    | "right-start"
    | "right-end";

export type DsOverlayZIndex = "dropdown" | "overlay" | "modal" | "toast";

export interface DsOverlayBaseOptions {
    /** Element the overlay is anchored to. Omit for modal or viewport overlays. */
    readonly anchor?: HTMLElement | null;
    /** Preferred placement relative to the anchor. Flips when it does not fit. */
    readonly placement?: DsOverlayPlacement;
    /** Distance in pixels from the anchor. Defaults to the `space2` density token. */
    readonly offset?: number;
    /** Full viewport overlay. Modal overlays trap focus and lock scroll by default. */
    readonly modal?: boolean;
    /** Allow pointer interaction with the overlay surface. */
    readonly interactive?: boolean;
    /** Lock body scrolling while open. Defaults to `true` for modal overlays. */
    readonly lockScroll?: boolean;
    /** Trap keyboard focus inside the overlay. Defaults to `true` for modal overlays. */
    readonly trapFocus?: boolean;
    /** Move focus into the overlay when it opens. Defaults to `true` for modal overlays. */
    readonly focusOnOpen?: boolean;
    /** Restore focus to the previously focused element when closed. */
    readonly restoreFocus?: boolean;
    /** Close when Escape is pressed. Defaults to `true`. */
    readonly closeOnEscape?: boolean;
    /** Close when a pointer goes down outside the overlay and its anchor. */
    readonly closeOnOutsidePointer?: boolean;
    /** Match the overlay minimum width to the anchor width. */
    readonly matchAnchorWidth?: boolean;
    /** Token-backed stacking layer. */
    readonly zIndex?: DsOverlayZIndex;
    /** Explicit density for portaled content. Omit to inherit from the trigger context. */
    readonly density?: string | null;
    /** Return false to prevent user-initiated close before the overlay is removed. */
    readonly beforeClose?: (reason: string) => boolean;
    /** Called after the overlay has closed, whether from user action or programmatic close. */
    readonly onClose?: (reason: string) => void;
}

export interface DsOverlayTemplateOptions extends DsOverlayBaseOptions {
    readonly template: TemplateRef<unknown>;
    readonly context?: unknown;
}

export interface DsOverlayComponentOptions<T> extends DsOverlayBaseOptions {
    readonly component: Type<T>;
    readonly inputs?: Readonly<Record<string, unknown>>;
    readonly setup?: (componentRef: ComponentRef<T>) => void;
}

export interface DsOverlayRef {
    readonly element: HTMLElement;
    readonly closed: boolean;
    close(reason?: string): void;
    updatePosition(): void;
    focusInitial(): void;
}

export interface ResolvedOverlayOptions {
    readonly anchor: HTMLElement | null;
    readonly placement: DsOverlayPlacement;
    readonly offset: number;
    readonly modal: boolean;
    readonly interactive: boolean;
    readonly lockScroll: boolean;
    readonly trapFocus: boolean;
    readonly focusOnOpen: boolean;
    readonly restoreFocus: boolean;
    readonly closeOnEscape: boolean;
    readonly closeOnOutsidePointer: boolean;
    readonly matchAnchorWidth: boolean;
    readonly zIndex: DsOverlayZIndex;
    readonly density?: string | null;
    readonly beforeClose?: (reason: string) => boolean;
    readonly onClose?: (reason: string) => void;
}

export function resolveOverlayOptions(
    options: DsOverlayBaseOptions,
): ResolvedOverlayOptions {
    const modal = options.modal ?? false;
    const hasAnchor = Boolean(options.anchor);

    return {
        anchor: options.anchor ?? null,
        placement: options.placement ?? "bottom-start",
        offset: options.offset ?? 0,
        modal,
        interactive: options.interactive ?? true,
        lockScroll: options.lockScroll ?? modal,
        trapFocus: options.trapFocus ?? modal,
        focusOnOpen: options.focusOnOpen ?? modal,
        restoreFocus: options.restoreFocus ?? true,
        closeOnEscape: options.closeOnEscape ?? true,
        closeOnOutsidePointer:
            options.closeOnOutsidePointer ?? (hasAnchor && !modal),
        matchAnchorWidth: options.matchAnchorWidth ?? false,
        zIndex:
            options.zIndex ??
            (modal ? "modal" : hasAnchor ? "dropdown" : "overlay"),
        density: options.density,
        beforeClose: options.beforeClose,
        onClose: options.onClose,
    };
}
