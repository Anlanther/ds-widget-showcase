import { expect, type Locator, type Page } from "@playwright/test";
import { openWidgetPreview } from "@testing-utils/testing-utils";

const LICENCE_DIAGNOSTIC_PATTERNS: readonly RegExp[] = [
    /^\*+$/,
    /\*+\s*AG Grid(?: and AG Charts)? Enterprise License\s*\*+/,
    /\*+\s*License Key Not Found\s*\*+/,
    /All AG Grid Enterprise features are unlocked for trial\./,
    /If you want to hide the watermark please email info@ag-grid\.com for a trial license key\./,
];

function isLicenceDiagnostic(text: string): boolean {
    return LICENCE_DIAGNOSTIC_PATTERNS.some((pattern) => pattern.test(text));
}

export function collectDiagnostics(page: Page): string[] {
    const diagnostics: string[] = [];
    page.on("console", (message) => {
        if (message.type() !== "error" && message.type() !== "warning") {
            return;
        }
        const text = message.text();
        if (isLicenceDiagnostic(text)) {
            return;
        }
        diagnostics.push(`${message.type()}: ${text}`);
    });
    page.on("pageerror", (error) => {
        diagnostics.push(`pageerror: ${error.message}`);
    });
    return diagnostics;
}

export async function openGridDemoPreview(page: Page): Promise<void> {
    await openWidgetPreview(page, {
        container: "widgets_grid_demo",
        rootTestId: "grid-demo-root",
        ready: gridRows(page).first(),
    });
}

export async function openGridDemoMode(
    page: Page,
    mode: "finance" | "hr" | "inventory" | "performance",
): Promise<void> {
    await openWidgetPreview(page, {
        container: "widgets_grid_demo",
        rootTestId: "grid-demo-root",
    });
    await page.getByTestId(`grid-demo-mode-${mode}`).click();
}

export async function openGridDemoServerMode(page: Page): Promise<Locator> {
    await openGridDemoPreview(page);
    await page.getByTestId("grid-demo-mode-server").click();
    const paginator = serverPaginator(page);
    await expect(paginator).toContainText("1 - 5 of 8");
    return paginator;
}

export function serverPaginator(page: Page): Locator {
    return page
        .getByTestId("grid-demo-paginator")
        .getByRole("navigation", { name: "Pagination" });
}

export function gridDemoButton(page: Page, testId: string): Locator {
    return page.getByTestId(testId).getByRole("button");
}

export function gridDemoCombobox(page: Page, testId: string): Locator {
    return page.getByTestId(testId).getByRole("combobox");
}

export function gridDemoInput(page: Page, testId: string): Locator {
    return page.getByTestId(testId).locator("input");
}

export function gridRows(page: Page): Locator {
    return page.locator(".ag-row");
}

export function gridCell(page: Page, rowIndex: number, colId: string): Locator {
    return page.locator(`.ag-row[row-index="${rowIndex}"] [col-id="${colId}"]`);
}

export function gridCells(page: Page, colId: string): Locator {
    return page.locator(`.ag-row .ag-cell[col-id="${colId}"]`);
}

export function gridHeaderCell(page: Page, colId: string): Locator {
    return page.locator(`.ag-header-cell[col-id="${colId}"]`);
}
