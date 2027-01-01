import type { ResolvedOverlayOptions } from "./overlay.types";

function isElement(document: Document, value: unknown): value is HTMLElement {
    const ctor = document.defaultView?.HTMLElement;
    return Boolean(ctor && value instanceof ctor);
}

export function createOverlayContainer(
    document: Document,
    options: ResolvedOverlayOptions,
): HTMLElement {
    const container = document.createElement("div");
    container.className = "ds-overlay-pane";
    container.style.position = "fixed";
    container.style.zIndex = `var(--ds-z-${options.zIndex})`;
    const density = resolveOverlayDensity(document, options);
    if (density) {
        container.setAttribute("data-ds-density", density);
    }

    if (options.modal) {
        container.style.inset = "0";
        container.style.pointerEvents = "auto";
    } else {
        container.style.top = "0";
        container.style.left = "0";
        container.style.pointerEvents = options.interactive ? "auto" : "none";
    }

    document.body.appendChild(container);
    return container;
}

function resolveOverlayDensity(
    document: Document,
    options: ResolvedOverlayOptions,
): string | null {
    if (options.density !== undefined) {
        return options.density;
    }
    const active = document.activeElement;
    const source =
        options.anchor ?? (isElement(document, active) ? active : null);
    const scoped = source?.closest("[data-ds-density]");
    return (
        scoped?.getAttribute("data-ds-density") ??
        document.documentElement?.getAttribute("data-ds-density") ??
        null
    );
}
