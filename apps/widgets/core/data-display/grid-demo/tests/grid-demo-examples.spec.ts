import { expect, test } from "@playwright/test";
import {
    collectDiagnostics,
    gridRows,
    openGridDemoMode,
} from "./grid-demo.helpers";

test.describe("grid demo examples", () => {
    test.describe.configure({ timeout: 120000 });

    test("loads finance positions and shows the chart substitute", async ({
        page,
    }) => {
        const diagnostics = collectDiagnostics(page);
        await openGridDemoMode(page, "finance");

        const finance = page.getByTestId("grid-demo-finance");
        await expect(finance).toBeVisible();
        await expect(finance.getByText("Loading finance positions")).toHaveCount(
            0,
        );
        await expect(
            page.locator(".ag-header-cell-text", { hasText: "Ticker" }),
        ).toBeVisible();
        await expect(gridRows(page).first()).toBeVisible();

        await page.getByTestId("grid-demo-finance-chart-toggle").click();
        await expect(page.getByTestId("grid-demo-finance-chart")).toBeVisible();
        await page.getByTestId("grid-demo-chart-close").click();
        await expect(page.getByTestId("grid-demo-finance-chart")).toHaveCount(
            0,
        );

        await expect.poll(() => diagnostics).toEqual([]);
    });

    test("shows a finance load error and recovers when cleared", async ({ page }) => {
        const diagnostics = collectDiagnostics(page);
        await openGridDemoMode(page, "finance");
        await expect(gridRows(page).first()).toBeVisible();

        const simulateQueryFailure = page.getByTestId(
            "grid-demo-simulate-query-failure",
        );
        await simulateQueryFailure.click();
        await expect(
            simulateQueryFailure.getByRole("checkbox"),
        ).toBeChecked();
        await expect(page.getByTestId("grid-demo-finance-error")).toBeVisible();

        await simulateQueryFailure.click();
        await expect(
            simulateQueryFailure.getByRole("checkbox"),
        ).not.toBeChecked();
        await expect(gridRows(page).first()).toBeVisible();

        await expect.poll(() => diagnostics).toEqual([]);
    });

    test("shows the HR employee tree", async ({ page }) => {
        const diagnostics = collectDiagnostics(page);
        await openGridDemoMode(page, "hr");

        await expect(page.getByTestId("grid-demo-hr")).toBeVisible();
        await expect(
            page.locator(".ag-header-cell-text", { hasText: "Employee" }),
        ).toBeVisible();
        await expect(
            page.locator(".ag-row .ag-group-value", {
                hasText: "Ashley Rivers",
            }),
        ).toBeVisible();

        await expect.poll(() => diagnostics).toEqual([]);
    });

    test("filters inventory and removes a row", async ({
        page,
    }) => {
        const diagnostics = collectDiagnostics(page);
        await openGridDemoMode(page, "inventory");
        await expect(gridRows(page).first()).toBeVisible();

        const firstRow = page.locator(".ag-row").first();
        await firstRow.locator(".ag-group-contracted").click();
        await expect(
            page.getByTestId("grid-demo-inventory-detail").first(),
        ).toBeVisible();
        await page
            .locator(".ag-row")
            .first()
            .locator(".ag-group-expanded")
            .click();
        await expect(
            page.getByTestId("grid-demo-inventory-detail"),
        ).toHaveCount(0);

        await page.getByTestId("grid-demo-inventory-status-active").click();
        await expect(gridRows(page)).toHaveCount(5);

        const search = page.getByTestId("grid-demo-inventory-search");
        await search.locator("input").fill("Blue Skies");
        await page.getByTestId("grid-demo-inventory-status-all").click();
        await expect(gridRows(page)).toHaveCount(1);

        await search.locator("input").fill("");
        await expect(gridRows(page)).toHaveCount(8);

        await page
            .locator(".ag-body-horizontal-scroll-viewport")
            .evaluate((element: HTMLElement) => {
                element.scrollLeft = element.scrollWidth;
            });
        const removeButton = page
            .locator('[col-id="actions"] button[data-action-id="remove"]')
            .first();
        await removeButton.click();
        await expect(page.locator(".ag-paging-row-summary-panel")).toContainText(
            "1 - 7 of 7",
        );

        await expect.poll(() => diagnostics).toEqual([]);
    });

    test("loads performance rows, filters them, and opens the chart", async ({
        page,
    }) => {
        const diagnostics = collectDiagnostics(page);
        await openGridDemoMode(page, "performance");

        const performance = page.getByTestId("grid-demo-performance");
        await expect(performance).toBeVisible();
        await expect(
            page.locator(".ag-header-group-cell", { hasText: "Participant" }),
        ).toBeVisible();
        await expect(gridRows(page).first()).toBeVisible();

        const filter = page.getByTestId("grid-demo-performance-filter");
        await filter.locator("input").fill("Alex");
        await expect(gridRows(page).first()).toContainText("Alex");
        await filter.locator("input").fill("");

        await page.getByTestId("grid-demo-performance-chart-toggle").click();
        await expect(
            page.getByTestId("grid-demo-performance-chart"),
        ).toBeVisible();
        await page.getByTestId("grid-demo-chart-close").click();
        await expect(
            page.getByTestId("grid-demo-performance-chart"),
        ).toHaveCount(0);

        await expect.poll(() => diagnostics).toEqual([]);
    });
});
