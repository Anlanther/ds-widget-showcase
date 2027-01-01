const MAXIMIZED_STYLE_PROPERTIES = [
    "--wsgrid-maximized-top",
    "--wsgrid-maximized-left",
    "--wsgrid-maximized-width",
    "--wsgrid-maximized-height",
] as const;

export function updateMaximizedBounds(
    host: HTMLElement,
    maximized: boolean,
): void {
    if (!maximized) {
        clearMaximizedBounds(host);
        return;
    }
    const rect = host.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) {
        return;
    }
    host.style.setProperty("--wsgrid-maximized-top", `${rect.top}px`);
    host.style.setProperty("--wsgrid-maximized-left", `${rect.left}px`);
    host.style.setProperty("--wsgrid-maximized-width", `${rect.width}px`);
    host.style.setProperty("--wsgrid-maximized-height", `${rect.height}px`);
}

function clearMaximizedBounds(host: HTMLElement): void {
    for (const property of MAXIMIZED_STYLE_PROPERTIES) {
        host.style.removeProperty(property);
    }
}
