import { expect, test } from "./fixtures/app-fixture";
import { ConsolePage } from "./pages/console-page";
import { APP_URLS } from "./models/url.model";
import { waitForWidgetRemotes } from "./utils/remotes";

interface WidgetStateEntry {
    readonly schemaVersion?: number;
    readonly state?: {
        readonly mode?: string;
        readonly pointVisibility?: Readonly<Record<string, boolean>>;
    };
}

test.describe("core chart workspace", () => {
    test.describe.configure({ timeout: 120000 });

    test.beforeAll(async () => {
        await waitForWidgetRemotes([
            "widgets_core_grid",
            "widgets_core_chart",
            "widgets_showcase_console",
            "widgets_message_logger",
        ]);
    });

    test("Orders app opens with Core Grid and Core Chart and restores chart state", async ({
        page,
        authorizePage,
    }) => {
        await page.goto(APP_URLS.root);
        await authorizePage.signIn();
        await page.getByTestId("app-card-orders").click();
        await expect(page.getByTestId("shell-tab-orders")).toBeVisible();

        await expect(page.getByTestId("core-grid-root")).toHaveCount(1);
        const chart = page.locator('[data-test="core-chart-root"]:visible');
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

        await chart
            .getByTestId("core-chart-mode-order-mix")
            .locator("button")
            .click();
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
                    const states = (await page.evaluate(async () => {
                        const response = await fetch("/api/me/widget-state");
                        return response.json();
                    })) as Record<string, WidgetStateEntry>;
                    const entries = Object.entries(states);
                    const mixKey = entries.find(([key]) =>
                        key.endsWith(":order-mix"),
                    );
                    const modeKey = entries.find(
                        ([key, entry]) =>
                            key.endsWith(":state") &&
                            entry.state?.mode === "order-mix",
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
        await expect(page.getByTestId("core-grid-root")).toHaveCount(1, {
            timeout: 20000,
        });
        const restoredChart = page.locator(
            '[data-test="core-chart-root"]:visible',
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
    }) => {
        const consolePage = new ConsolePage(page);
        await page.goto(APP_URLS.root);
        await authorizePage.signIn();
        await consolePage.openConsoleLab();
        await page.getByTestId("wsidebar-nav-activity").click();

        await page.getByTestId("wsidebar-widgets-toggle").click();
        await page.getByTestId("wmenu-add-core-chart").click();
        await page.getByTestId("wmenu-close").click();

        const chart = page.locator('[data-test="core-chart-root"]:visible');
        await expect(chart).toHaveCount(1);
        await expect(chart.locator(".highcharts-root")).toBeVisible({
            timeout: 20000,
        });
        await chart
            .getByTestId("core-chart-mode-quote-volume")
            .locator("button")
            .click();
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
