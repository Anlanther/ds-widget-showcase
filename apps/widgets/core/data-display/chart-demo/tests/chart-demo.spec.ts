import { expect, test, type Locator, type Page } from "@playwright/test";
import {
    collectPageDiagnostics,
    openWidgetPreview,
} from "@testing-utils/testing-utils";

async function selectMode(
    page: Page,
    root: Locator,
    mode: string,
): Promise<void> {
    await root.getByTestId("chart-demo-mode-select").getByRole("combobox").click();
    await page.locator(`[data-test="chart-demo-mode-${mode}"]:visible`).click();
}

test.describe("chart demo widget", () => {
    test.describe.configure({ timeout: 120000 });

    test("renders themed Highcharts modes, selects points, and restores chart state", async ({
        page,
    }) => {
        const diagnostics = collectPageDiagnostics(page);
        const root = page.getByTestId("chart-demo-root");
        const chart = root.getByTestId("wkchart-root");
        const rootSvg = chart.locator(".highcharts-root");
        await openWidgetPreview(page, {
            container: "widgets_chart_demo",
            rootTestId: "chart-demo-root",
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

        await selectMode(page, root, "column");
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
        await expect(root.getByTestId("chart-demo-selection")).toContainText(
            "EURUSD (Quote volume): 24500000",
        );

        await selectMode(page, root, "donut");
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

        await selectMode(page, root, "line");
        await expect(chart.locator(".highcharts-title")).toContainText(
            "Order flow",
        );
        await selectMode(page, root, "donut");
        await expect(chart.locator(".highcharts-title")).toContainText(
            "Order mix",
        );
        await expect(
            chart
                .locator(".highcharts-legend-item")
                .filter({ hasText: "Rejected" }),
        ).toHaveClass(/highcharts-legend-item-hidden/);

        const remainingModes: readonly (readonly [string, string])[] = [
            ["bar", "Orders by account"],
            ["pie", "Order side"],
            ["gauge", "Order fill rate"],
            ["bubble", "Quote bubble"],
            ["scatter", "Quote scatter"],
            ["heatmap", "Order activity"],
        ];
        for (const [mode, title] of remainingModes) {
            await selectMode(page, root, mode);
            await expect(chart.locator(".highcharts-title")).toContainText(
                title,
                { timeout: 20000 },
            );
            await expect(rootSvg).toBeVisible({ timeout: 20000 });
            await expect(root.getByTestId("wkchart-loading")).toHaveCount(0, {
                timeout: 20000,
            });
        }

        await expect.poll(() => diagnostics).toEqual([]);
    });
});
