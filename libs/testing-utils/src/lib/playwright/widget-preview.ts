import type { Locator, Page } from "@playwright/test";

export interface WidgetPreviewOptions {
    readonly container: string;
    readonly rootTestId: string;
    readonly ready?: Locator;
}

export function widgetPreviewPath(container: string): string {
    return `/widgets/${container}/`;
}

export function collectPageDiagnostics(page: Page): string[] {
    const diagnostics: string[] = [];
    page.on("console", (message) => {
        if (message.type() !== "error" && message.type() !== "warning") {
            return;
        }
        diagnostics.push(`${message.type()}: ${message.text()}`);
    });
    page.on("pageerror", (error) => {
        diagnostics.push(`pageerror: ${error.message}`);
    });
    return diagnostics;
}

export async function waitForVisible(
    locator: Locator,
    timeout = 15000,
): Promise<void> {
    await locator.first().waitFor({ state: "visible", timeout });
}

export async function openWidgetPreview(
    page: Page,
    options: WidgetPreviewOptions,
): Promise<void> {
    await page.goto(widgetPreviewPath(options.container));
    await page.getByTestId(options.rootTestId).waitFor({
        state: "visible",
        timeout: 15000,
    });
    if (options.ready) {
        await waitForVisible(options.ready);
    }
}
