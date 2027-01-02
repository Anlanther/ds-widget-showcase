import { expect, test } from "../fixtures/app-fixture";
import { APP_URLS } from "../models/url.model";
import { collectPageDiagnostics } from "../../libs/testing-utils/src/index";
import { waitForWidgetRemotes } from "../utils/remotes";

const GRID_CONFIG_IDS = [
    "orders-blotter",
    "editable-budget",
    "compact-watchlist",
    "risk-matrix",
    "trade-journal",
] as const;

const CHART_CONFIGS = [
    {
        id: "revenue-line",
        title: "Quarterly revenue",
        legend: "Recurring",
    },
    {
        id: "regional-bar",
        title: "Regional sales",
        dataLabels: true,
    },
    {
        id: "allocation-pie",
        title: "Portfolio allocation",
        legend: "Equities",
    },
    {
        id: "risk-scatter",
        title: "Risk versus return",
        legend: "Equities",
    },
    {
        id: "traffic-area",
        title: "Website traffic",
        legend: "Organic",
    },
] as const;

const RANDOM_VALUES = [0.1, 0.3, 0.5, 0.7, 0.9] as const;

test.describe("config widgets interop", () => {
    test.describe.configure({ timeout: 180000 });

    test.beforeAll(async () => {
        await waitForWidgetRemotes([
            "widgets_core_filter",
            "widgets_config_grid",
            "widgets_config_chart",
        ]);
    });

    test("broadcasts grid and chart endpoints to render every random config", async ({
        page,
        authorizePage,
    }) => {
        const diagnostics = collectPageDiagnostics(page);
        await page.goto(APP_URLS.root);
        await authorizePage.signIn();
        await page
            .getByTestId("apps-grid")
            .getByTestId("app-card-core-dashboard")
            .click();
        await expect(
            page.getByTestId("shell-tab-core-dashboard"),
        ).toBeVisible();
        await page.getByTestId("wsidebar-nav-config-demos").click();

        const filter = page.locator('[data-test="cfilter-root"]:visible');
        const grid = page.locator('[data-test="config-grid-root"]:visible');
        const chart = page.locator('[data-test="config-chart-root"]:visible');
        await expect(filter).toHaveCount(1);
        await expect(grid).toHaveCount(1);
        await expect(chart).toHaveCount(1);
        await expect(grid.getByTestId("config-grid-idle")).toBeVisible();
        await expect(chart.getByTestId("config-chart-idle")).toBeVisible();

        const gridButton = filter
            .getByTestId("cfilter-config-grid")
            .locator("button");
        const chartButton = filter
            .getByTestId("cfilter-config-chart")
            .locator("button");

        for (const [index, configId] of GRID_CONFIG_IDS.entries()) {
            await page.evaluate((value) => {
                Math.random = () => value;
            }, RANDOM_VALUES[index]);
            await gridButton.click();
            const gridLayout = grid.getByTestId("config-grid-layout");
            await expect(gridLayout).toHaveAttribute(
                "data-config-id",
                configId,
                { timeout: 15000 },
            );
            await expect(
                grid.getByTestId("config-grid-endpoint"),
            ).toContainText("/api/core-demo/config-grid");
            const gridRoot = grid.getByTestId("config-grid-ag");
            await expect(gridRoot.locator(".ag-row").first()).toBeVisible({
                timeout: 15000,
            });
            if (configId === "orders-blotter") {
                await expect(
                    gridRoot.locator(".ag-paging-panel"),
                ).toBeVisible();
                await expect(
                    gridRoot.locator(".ag-header-cell-text", {
                        hasText: "Reference",
                    }),
                ).toBeVisible();
            }
            if (configId === "editable-budget") {
                await expect(gridRoot.locator(".ag-row-pinned")).toHaveCount(1);
                await expect(
                    gridRoot.locator(".ag-header-cell-text", {
                        hasText: "Department",
                    }),
                ).toBeVisible();
            }
            if (configId === "compact-watchlist") {
                await expect(gridRoot.locator(".ag-row")).toHaveCount(3, {
                    timeout: 15000,
                });
                await expect(
                    gridRoot.locator(".ag-header-cell-text", {
                        hasText: "Ticker",
                    }),
                ).toBeVisible();
            }
            if (configId === "risk-matrix") {
                await expect(gridRoot.locator(".ag-row-pinned")).toHaveCount(1);
                await expect(
                    gridRoot.locator(".ag-paging-panel"),
                ).toBeVisible();
            }
            if (configId === "trade-journal") {
                await expect(gridRoot.locator(".ag-row-pinned")).toHaveCount(0);
                await expect(
                    gridRoot.locator(".ag-header-cell-text", {
                        hasText: "Strategy",
                    }),
                ).toBeVisible();
            }
        }

        for (const [index, config] of CHART_CONFIGS.entries()) {
            await page.evaluate((value) => {
                Math.random = () => value;
            }, RANDOM_VALUES[index]);
            await chartButton.click();
            const chartLayout = chart.getByTestId("config-chart-layout");
            await expect(chartLayout).toHaveAttribute(
                "data-config-id",
                config.id,
                { timeout: 15000 },
            );
            await expect(
                chart.getByTestId("config-chart-endpoint"),
            ).toContainText("/api/core-demo/config-chart");
            const chartRoot = chart.getByTestId("wkchart-root");
            await expect(chartRoot.locator(".highcharts-root")).toBeVisible({
                timeout: 15000,
            });
            await expect(chartRoot.locator(".highcharts-title")).toContainText(
                config.title,
                { timeout: 15000 },
            );
            if (config.id === "risk-scatter") {
                await expect(
                    chartRoot
                        .locator(".highcharts-scatter-series .highcharts-point")
                        .first(),
                ).toBeVisible({ timeout: 15000 });
            }
            if ("legend" in config) {
                await expect(
                    chartRoot
                        .locator(".highcharts-legend-item")
                        .filter({ hasText: config.legend }),
                ).toBeVisible({ timeout: 15000 });
            }
            if ("dataLabels" in config) {
                await expect(
                    chartRoot.locator(".highcharts-data-label").first(),
                ).toBeVisible({ timeout: 15000 });
            }
        }

        await expect
            .poll(() =>
                diagnostics.filter(
                    (entry) => !entry.includes("401 (Unauthorized)"),
                ),
            )
            .toEqual([]);
    });

    test("standalone previews show the idle state until an endpoint arrives", async ({
        page,
    }) => {
        const diagnostics = collectPageDiagnostics(page);
        await page.goto("http://localhost:4300/widgets/widgets_config_grid/");
        await expect(page.getByTestId("config-grid-root")).toBeVisible({
            timeout: 15000,
        });
        await expect(page.getByTestId("config-grid-idle")).toBeVisible();
        await page.goto("http://localhost:4300/widgets/widgets_config_chart/");
        await expect(page.getByTestId("config-chart-root")).toBeVisible({
            timeout: 15000,
        });
        await expect(page.getByTestId("config-chart-idle")).toBeVisible();
        await expect.poll(() => diagnostics).toEqual([]);
    });
});
