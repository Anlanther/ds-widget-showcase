import { DOCUMENT } from "@angular/common";
import {
    ApplicationRef,
    DestroyRef,
    EnvironmentInjector,
    Service,
    createComponent,
    inject,
} from "@angular/core";
import { createOverlayContainer } from "./overlay-container";
import { trapFocusTab } from "./overlay-focus";
import { OverlayRefImpl } from "./overlay-ref";
import { OverlayScrollLock } from "./overlay-scroll-lock";
import {
    DsOverlayBaseOptions,
    DsOverlayComponentOptions,
    DsOverlayRef,
    DsOverlayTemplateOptions,
    ResolvedOverlayOptions,
    resolveOverlayOptions,
} from "./overlay.types";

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
    private readonly scrollLock = new OverlayScrollLock();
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
            trapFocusTab(event, ref.element);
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
        const container = createOverlayContainer(this.document, resolved);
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
        const container = createOverlayContainer(this.document, resolved);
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
            this.scrollLock.lock(this.document);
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

    private releaseOverlay(
        ref: OverlayRefImpl,
        options: ResolvedOverlayOptions,
    ): void {
        const index = this.stack.indexOf(ref);
        if (index >= 0) {
            this.stack.splice(index, 1);
        }
        if (options.lockScroll) {
            this.scrollLock.unlock(this.document);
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
