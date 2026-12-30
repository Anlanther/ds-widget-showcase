import { signal } from "@angular/core";
import { DsDialogSize } from "./dialog.types";

export class DsDialogMetrics {
    readonly observedSize = signal<DsDialogSize | null>(null, {
        debugName: "dialog.observedSize",
    });
    readonly viewportSize = signal<DsDialogSize>(
        { width: 0, height: 0 },
        { debugName: "dialog.viewportSize" },
    );
    private resizeObserver: ResizeObserver | null = null;
    private viewportListener: (() => void) | null = null;

    constructor(private readonly document: Document) {}

    attach(element: HTMLElement | null): void {
        if (element && typeof ResizeObserver !== "undefined") {
            this.resizeObserver = new ResizeObserver(() => {
                this.measure(element);
            });
            this.resizeObserver.observe(element);
            this.measure(element);
        }
        const view = this.document.defaultView;
        if (view) {
            const update = (): void => this.updateViewportSize();
            this.viewportListener = update;
            view.addEventListener("resize", update);
        }
        this.updateViewportSize();
    }

    detach(): void {
        this.resizeObserver?.disconnect();
        this.resizeObserver = null;
        const view = this.document.defaultView;
        if (view && this.viewportListener) {
            view.removeEventListener("resize", this.viewportListener);
        }
        this.viewportListener = null;
    }

    private measure(element: HTMLElement): void {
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
}
