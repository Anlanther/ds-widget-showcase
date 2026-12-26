import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";

const CORE_CHART_URL = "http://localhost:4300/widgets/widgets_core_chart/";

function collectDiagnostics(page: Page): string[] {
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

test.describe("core chart widget", () => {
    test.describe.configure({ timeout: 120000 });

    test("renders themed Highcharts modes, selects points, and restores chart state", async ({
        page,
    }) => {
        const diagnostics = collectDiagnostics(page);
        await page.goto(CORE_CHART_URL);

        const root = page.getByTestId("core-chart-root");
        await expect(
            root.getByRole("heading", { name: "Core Chart Widget" }).first(),
        ).toBeVisible();
        const chart = root.getByTestId("wkchart-root");
        const rootSvg = chart.locator(".highcharts-root");
        await expect(rootSvg).toBeVisible({ timeout: 15000 });
        await expect(chart.locator(".highcharts-title")).toContainText(
            "Order flow",
        );
        await expect(chart.locator(".highcharts-credits")).toContainText(
            "Highcharts.com",
        );
        await expect(root.getByTestId("wkchart-loading")).toHaveCount(0, {
            timeout: 15000,
        });
        await expect(chart.locator(".highcharts-series").first()).toBeVisible();

        await root
            .getByTestId("core-chart-mode-quote-volume")
            .locator("button")
            .click();
        await expect(chart.locator(".highcharts-title")).toContainText(
            "Quote volume",
        );
        await expect(chart.locator(".highcharts-xaxis-labels")).toContainText(
            "ACME",
        );
        const firstColumn = chart
            .locator(".highcharts-series .highcharts-point")
            .first();
        await expect(firstColumn).toBeVisible({ timeout: 15000 });
        await firstColumn.click({ force: true });
        await expect(root.getByTestId("core-chart-selection")).toContainText(
            "EURUSD (Quote volume): 24500000",
        );

        await root
            .getByTestId("core-chart-mode-order-mix")
            .locator("button")
            .click();
        await expect(chart.locator(".highcharts-title")).toContainText(
            "Order mix",
        );
        const rejectedLegendItem = chart
            .locator(".highcharts-legend-item")
            .filter({ hasText: "Rejected" });
        await expect(rejectedLegendItem).toBeVisible({ timeout: 15000 });
        await rejectedLegendItem.click();
        await expect(rejectedLegendItem).toHaveClass(
            /highcharts-legend-item-hidden/,
        );

        await root
            .getByTestId("core-chart-mode-order-flow")
            .locator("button")
            .click();
        await expect(chart.locator(".highcharts-title")).toContainText(
            "Order flow",
        );
        await root
            .getByTestId("core-chart-mode-order-mix")
            .locator("button")
            .click();
        await expect(chart.locator(".highcharts-title")).toContainText(
            "Order mix",
        );
        await expect(
            chart
                .locator(".highcharts-legend-item")
                .filter({ hasText: "Rejected" }),
        ).toHaveClass(/highcharts-legend-item-hidden/);

        await expect.poll(() => diagnostics).toEqual([]);
    });
});
