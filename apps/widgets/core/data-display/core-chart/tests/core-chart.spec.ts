import { expect, test } from "@playwright/test";
import {
    collectPageDiagnostics,
    openWidgetPreview,
} from "@testing-utils/testing-utils";

test.describe("core chart widget", () => {
    test.describe.configure({ timeout: 120000 });

    test("renders themed Highcharts modes, selects points, and restores chart state", async ({
        page,
    }) => {
        const diagnostics = collectPageDiagnostics(page);
        const root = page.getByTestId("core-chart-root");
        const chart = root.getByTestId("wkchart-root");
        const rootSvg = chart.locator(".highcharts-root");
        await openWidgetPreview(page, {
            container: "widgets_core_chart",
            rootTestId: "core-chart-root",
            ready: rootSvg,
        });
        await expect(root).toBeVisible();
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
