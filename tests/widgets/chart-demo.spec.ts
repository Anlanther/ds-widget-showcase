import type { Locator, Page } from "@playwright/test";
import { expect, test } from "../fixtures/app-fixture";
import { APP_URLS } from "../models/url.model";
import { readWidgetStates } from "../utils/backend";
import { waitForWidgetRemotes } from "../utils/remotes";

async function selectChartMode(
    page: Page,
    chartRoot: Locator,
    mode: string,
): Promise<void> {
    await chartRoot.getByTestId("chart-demo-mode-select").getByRole("combobox").click();
    await page.locator(`[data-test="chart-demo-mode-${mode}"]:visible`).click();
}

test.describe("chart demo workspace", () => {
    test.describe.configure({ timeout: 120000 });

    test.beforeAll(async () => {
        await waitForWidgetRemotes([
            "widgets_grid_demo",
            "widgets_chart_demo",
            "widgets_showcase_console",
            "widgets_message_logger",
        ]);
    });

    test("Core Dashboard opens with Grid Demo and Chart Demo and restores chart state", async ({
        page,
        authorizePage,
    }) => {
        await page.goto(APP_URLS.root);
        await authorizePage.signIn();
        await page
            .getByTestId("apps-grid")
            .getByTestId("app-card-core-dashboard")
            .click();
        await expect(
            page.getByTestId("shell-tab-core-dashboard"),
        ).toBeVisible();
        await page.getByTestId("wsidebar-nav-typical-dashboard").click();

        await expect(page.getByTestId("grid-demo-root")).toHaveCount(1);
        const chart = page.locator('[data-test="chart-demo-root"]:visible');
        await expect(chart).toHaveCount(1);
        await expect(chart.locator(".highcharts-root")).toBeVisible({
            timeout: 20000,
        });
        await expect(chart.getByTestId("wkchart-loading")).toHaveCount(0, {
            timeout: 20000,
        });
        await expect(chart.locator(".highcharts-credits")).toContainText(
            "Highcharts.com",
        );

        await selectChartMode(page, chart, "donut");
        await expect(chart.locator(".highcharts-title")).toContainText(
            "Order mix",
        );
        const rejected = chart
            .locator(".highcharts-legend-item")
            .filter({ hasText: "Rejected" });
        await expect(rejected).toBeVisible({ timeout: 15000 });
        await rejected.click();
        await expect(rejected).toHaveClass(/highcharts-legend-item-hidden/);

        await expect
            .poll(
                async () => {
                    const states = await readWidgetStates(page);
                    const entries = Object.entries(states);
                    const mixKey = entries.find(([key]) =>
                        key.endsWith(":donut"),
                    );
                    const modeKey = entries.find(
                        ([key, entry]) =>
                            key.endsWith(":state") &&
                            entry.state?.mode === "donut",
                    );
                    return {
                        modePersisted: modeKey !== undefined,
                        rejectedHidden:
                            mixKey?.[1].state?.pointVisibility?.[
                                "status:rejected"
                            ] === false,
                    };
                },
                { timeout: 10000 },
            )
            .toEqual({
                modePersisted: true,
                rejectedHidden: true,
            });

        await page.reload();
        await page.getByTestId("wsidebar-nav-typical-dashboard").click();
        await expect(page.getByTestId("grid-demo-root")).toHaveCount(1, {
            timeout: 20000,
        });
        const restoredChart = page.locator(
            '[data-test="chart-demo-root"]:visible',
        );
        await expect(restoredChart).toHaveCount(1, { timeout: 20000 });
        await expect(restoredChart.locator(".highcharts-title")).toContainText(
            "Order mix",
            { timeout: 20000 },
        );
        await expect(
            restoredChart
                .locator(".highcharts-legend-item")
                .filter({ hasText: "Rejected" }),
        ).toHaveClass(/highcharts-legend-item-hidden/, { timeout: 15000 });
    });

    test("publishes selected chart points to the message logger", async ({
        page,
        authorizePage,
        workspacePage,
    }) => {
        await workspacePage.openShowcaseConsole(authorizePage);
        await page
            .getByTestId("wsidebar-nav-widget-showcase-interactions")
            .click();

        await workspacePage.addWidget("chart-demo");

        const chart = page.locator('[data-test="chart-demo-root"]:visible');
        await expect(chart).toHaveCount(1);
        await expect(chart.locator(".highcharts-root")).toBeVisible({
            timeout: 20000,
        });
        await selectChartMode(page, chart, "column");
        await expect(chart.locator(".highcharts-title")).toContainText(
            "Quote volume",
        );
        const firstColumn = chart
            .locator(".highcharts-series .highcharts-point")
            .first();
        await expect(firstColumn).toBeVisible({ timeout: 15000 });
        await firstColumn.click({ force: true });

        await expect(
            page
                .getByTestId("msglog-root")
                .getByText('Chart point "EURUSD" in Quote volume: 24500000'),
        ).toBeVisible();
    });
});
