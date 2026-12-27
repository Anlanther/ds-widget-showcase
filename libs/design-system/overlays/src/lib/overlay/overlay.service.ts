import { DOCUMENT } from "@angular/common";
import {
    ApplicationRef,
    DestroyRef,
    EnvironmentInjector,
    Service,
    createComponent,
    inject,
} from "@angular/core";
import {
    findInitialFocus,
    focusElement,
    getFocusableElements,
} from "./overlay-focus";
import { positionOverlay, readTokenPixels } from "./overlay-position";
import {
    DsOverlayBaseOptions,
    DsOverlayComponentOptions,
    DsOverlayRef,
    DsOverlayTemplateOptions,
    ResolvedOverlayOptions,
    resolveOverlayOptions,
} from "./overlay.types";

class OverlayRefImpl implements DsOverlayRef {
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

/**
 * Shared overlay infrastructure for portal mounting, anchored positioning,
 * dismissal, focus management, and scroll locking.
 */
@Service()
export class DsOverlayService {
    private readonly document = inject(DOCUMENT);
    private readonly applicationRef = inject(ApplicationRef);
    private readonly environmentInjector = inject(EnvironmentInjector);
    private readonly stack: OverlayRefImpl[] = [];
    private scrollLockCount = 0;
    private previousBodyOverflow = "";
    private listenersAttached = false;

    private readonly handleDocumentKeydown = (event: KeyboardEvent): void => {
        const ref = this.topRef();
        if (!ref) {
            return;
        }
        if (event.key === "Escape" && ref.options.closeOnEscape) {
            event.preventDefault();
            event.stopPropagation();
            ref.close("escape");
            return;
        }
        if (event.key === "Tab" && ref.options.trapFocus) {
            this.trapFocusTab(event, ref.element);
        }
    };

    private readonly handleDocumentPointerdown = (
        event: PointerEvent,
    ): void => {
        const ref = this.topRef();
        if (!ref || !ref.options.closeOnOutsidePointer) {
            return;
        }
        const target = event.target;
        if (!this.isNode(target)) {
            return;
        }
        if (ref.element.contains(target)) {
            return;
        }
        const anchor = ref.options.anchor;
        if (anchor && anchor.contains(target)) {
            return;
        }
        ref.close("outside");
    };

    constructor() {
        inject(DestroyRef).onDestroy(() => {
            for (const ref of [...this.stack].reverse()) {
                ref.close();
            }
            this.removeDocumentListeners();
        });
    }

    openTemplate(options: DsOverlayTemplateOptions): DsOverlayRef {
        const resolved = this.resolveOptions(options);
        const container = this.createContainer(resolved);
        const viewRef = options.template.createEmbeddedView(
            options.context ?? {},
        );
        this.applicationRef.attachView(viewRef);
        viewRef.detectChanges();

        for (const node of viewRef.rootNodes) {
            if (this.isNode(node)) {
                container.appendChild(node);
            }
        }
        viewRef.detectChanges();

        return this.registerOverlay(container, resolved, () => {
            this.detachView(viewRef);
            viewRef.destroy();
        });
    }

    openComponent<T>(options: DsOverlayComponentOptions<T>): DsOverlayRef {
        const resolved = this.resolveOptions(options);
        const container = this.createContainer(resolved);
        const componentRef = createComponent(options.component, {
            environmentInjector: this.environmentInjector,
        });

        for (const [key, value] of Object.entries(options.inputs ?? {})) {
            componentRef.setInput(key, value);
        }
        options.setup?.(componentRef);

        this.applicationRef.attachView(componentRef.hostView);
        container.appendChild(
            componentRef.location.nativeElement as HTMLElement,
        );
        componentRef.changeDetectorRef.detectChanges();

        return this.registerOverlay(container, resolved, () => {
            this.detachView(componentRef.hostView);
            componentRef.destroy();
        });
    }

    private registerOverlay(
        container: HTMLElement,
        options: ResolvedOverlayOptions,
        destroyView: () => void,
    ): DsOverlayRef {
        const ref = new OverlayRefImpl(
            container,
            options,
            destroyView,
            (closedRef) => {
                this.releaseOverlay(closedRef, options);
            },
        );

        this.stack.push(ref);
        this.attachDocumentListeners();

        if (options.lockScroll) {
            this.lockScroll();
        }

        if (options.anchor) {
            ref.updatePosition();
            const view = this.document.defaultView;
            if (view) {
                const update = () => ref.updatePosition();
                view.addEventListener("resize", update);
                view.addEventListener("scroll", update, true);
                const visualViewport = view.visualViewport;
                visualViewport?.addEventListener("resize", update);
                visualViewport?.addEventListener("scroll", update);
                ref.addCleanup(() => {
                    view.removeEventListener("resize", update);
                    view.removeEventListener("scroll", update, true);
                    visualViewport?.removeEventListener("resize", update);
                    visualViewport?.removeEventListener("scroll", update);
                });
            }
        }

        if (options.focusOnOpen) {
            ref.focusInitial();
        }

        return ref;
    }

    private resolveOptions(
        options: DsOverlayBaseOptions,
    ): ResolvedOverlayOptions {
        const resolved = resolveOverlayOptions(options);
        if (
            options.zIndex === undefined &&
            (resolved.zIndex === "dropdown" || resolved.zIndex === "overlay") &&
            this.stack.some((ref) => ref.options.modal)
        ) {
            return { ...resolved, zIndex: "modal" };
        }
        return resolved;
    }

    private createContainer(options: ResolvedOverlayOptions): HTMLElement {
        const container = this.document.createElement("div");
        container.className = "ds-overlay-pane";
        container.style.position = "fixed";
        container.style.zIndex = `var(--ds-z-${options.zIndex})`;
        const density = this.resolveDensity(options);
        if (density) {
            container.setAttribute("data-ds-density", density);
        }

        if (options.modal) {
            container.style.inset = "0";
            container.style.pointerEvents = "auto";
        } else {
            container.style.top = "0";
            container.style.left = "0";
            container.style.pointerEvents = options.interactive
                ? "auto"
                : "none";
        }

        this.document.body.appendChild(container);
        return container;
    }

    private resolveDensity(options: ResolvedOverlayOptions): string | null {
        if (options.density !== undefined) {
            return options.density;
        }
        const active = this.document.activeElement;
        const source =
            options.anchor ?? (this.isElement(active) ? active : null);
        const scoped = source?.closest("[data-ds-density]");
        return (
            scoped?.getAttribute("data-ds-density") ??
            this.document.documentElement?.getAttribute("data-ds-density") ??
            null
        );
    }

    private isElement(value: unknown): value is HTMLElement {
        const ctor = this.document.defaultView?.HTMLElement;
        return Boolean(ctor && value instanceof ctor);
    }

    private releaseOverlay(
        ref: OverlayRefImpl,
        options: ResolvedOverlayOptions,
    ): void {
        const index = this.stack.indexOf(ref);
        if (index >= 0) {
            this.stack.splice(index, 1);
        }
        if (options.lockScroll) {
            this.unlockScroll();
        }
        if (this.stack.length === 0) {
            this.removeDocumentListeners();
        }
    }

    private attachDocumentListeners(): void {
        if (this.listenersAttached) {
            return;
        }
        this.listenersAttached = true;
        this.document.addEventListener(
            "keydown",
            this.handleDocumentKeydown,
            true,
        );
        this.document.addEventListener(
            "pointerdown",
            this.handleDocumentPointerdown,
            true,
        );
    }

    private removeDocumentListeners(): void {
        if (!this.listenersAttached) {
            return;
        }
        this.listenersAttached = false;
        this.document.removeEventListener(
            "keydown",
            this.handleDocumentKeydown,
            true,
        );
        this.document.removeEventListener(
            "pointerdown",
            this.handleDocumentPointerdown,
            true,
        );
    }

    private trapFocusTab(event: KeyboardEvent, container: HTMLElement): void {
        const focusables = getFocusableElements(container);
        if (focusables.length === 0) {
            event.preventDefault();
            return;
        }
        const active = this.document.activeElement as HTMLElement | null;
        const index = active ? focusables.indexOf(active) : -1;
        if (event.shiftKey) {
            if (index <= 0) {
                event.preventDefault();
                focusElement(focusables[focusables.length - 1]);
            }
        } else if (index === -1 || index === focusables.length - 1) {
            event.preventDefault();
            focusElement(focusables[0]);
        }
    }

    private lockScroll(): void {
        if (this.scrollLockCount === 0) {
            this.previousBodyOverflow = this.document.body.style.overflow;
            this.document.body.style.overflow = "hidden";
        }
        this.scrollLockCount += 1;
    }

    private unlockScroll(): void {
        this.scrollLockCount = Math.max(0, this.scrollLockCount - 1);
        if (this.scrollLockCount === 0) {
            this.document.body.style.overflow = this.previousBodyOverflow;
        }
    }

    private topRef(): OverlayRefImpl | null {
        return this.stack.length > 0 ? this.stack[this.stack.length - 1] : null;
    }

    private isNode(value: unknown): value is Node {
        const nodeType = this.document.defaultView?.Node;
        return Boolean(nodeType && value instanceof nodeType);
    }

    private detachView(viewRef: { destroy(): void }): void {
        try {
            this.applicationRef.detachView(viewRef as never);
        } catch {
            // The view may already be detached when the application is destroyed.
        }
    }
}
