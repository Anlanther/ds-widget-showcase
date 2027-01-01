import type { Locator, Page } from "@playwright/test";
import {
    collectPageDiagnostics,
    openWidgetPreview,
} from "@testing-utils/testing-utils";

export function collectDiagnostics(page: Page): string[] {
    return collectPageDiagnostics(page);
}

export async function openGridDemoPreview(page: Page): Promise<void> {
    await openWidgetPreview(page, {
        container: "widgets_grid_demo",
        rootTestId: "grid-demo-root",
        ready: gridRows(page).first(),
    });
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
