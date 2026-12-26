import {
    countCompositionPlacements,
    countLifecycleRecords,
} from "./utils/configuration-fixtures";
import { expect, test } from "./fixtures/app-fixture";
import { APP_URLS } from "./models/url.model";
import { waitForWidgetRemotes } from "./utils/remotes";

test.describe("widget lifecycle console", () => {
    test.describe.configure({ timeout: 180000 });

    test.beforeAll(async () => {
        await waitForWidgetRemotes();
    });

    test("shows lifecycle, usage and consolidation signals after widgets render", async ({
        page,
        authorizePage,
    }) => {
        const widgetCount = countLifecycleRecords();
        const securitySearchCompositions =
            countCompositionPlacements("security-search");
        expect(securitySearchCompositions).toBeGreaterThan(0);

        await page.goto(APP_URLS.root);
        await authorizePage.signInAs("analyst");
        await expect(page.getByTestId("apps-heading")).toBeVisible();

        await page.getByTestId("app-card-research-workspace").click();
        await expect(
            page.getByTestId("shell-tab-research-workspace"),
        ).toBeVisible();
        await expect(
            page.locator('[data-test="secsearch-root"]:visible'),
        ).toBeVisible();
        await expect(page.getByTestId("widget-loading")).toHaveCount(0);

        await page.getByTestId("shell-tab-widget-lifecycle").click();
        await expect(page.getByTestId("lifecycle-heading")).toBeVisible();
        await expect(page.getByTestId("lifecycle-summary")).toContainText(
            `${widgetCount} widgets`,
        );
        await expect(
            page.getByTestId("lifecycle-rows").locator("button"),
        ).toHaveCount(widgetCount);

        await page.getByTestId("lifecycle-row-security-search").click();
        await expect(page.getByTestId("lifecycle-detail-title")).toHaveText(
            "Security Search",
        );
        await expect(page.getByTestId("lifecycle-detail-status")).toContainText(
            "active",
        );
        await expect(
            page.getByTestId("lifecycle-composition-count"),
        ).toHaveText(String(securitySearchCompositions));
        await expect(
            page.getByTestId("lifecycle-usage-renders"),
        ).not.toHaveText("0", { timeout: 15000 });
        await expect(
            page.getByTestId("lifecycle-candidate-credit-ratings"),
        ).toBeVisible();
        await expect(
            page.getByTestId("lifecycle-candidate-credit-ratings"),
        ).toContainText("shared message channel");

        await page
            .getByTestId("lifecycle-domain-filter")
            .getByRole("combobox")
            .click();
        await page.getByRole("option", { name: "core", exact: true }).click();
        await page
            .getByTestId("lifecycle-capability-group-filter")
            .getByRole("combobox")
            .click();
        await page
            .getByRole("option", { name: "Messaging", exact: true })
            .click();
        await expect(page.getByTestId("lifecycle-count")).toContainText(
            "3 shown",
        );
        await page
            .getByTestId("lifecycle-domain-filter")
            .getByRole("combobox")
            .click();
        await page
            .getByRole("option", { name: "investment-research", exact: true })
            .click();
        await expect(
            page.getByTestId("lifecycle-capability-group-filter"),
        ).toContainText("All capability groups");
        await expect(page.getByTestId("lifecycle-count")).toContainText(
            "2 shown",
        );
        await page.getByTestId("lifecycle-clear-filters").click();
        await expect(page.getByTestId("lifecycle-count")).toContainText(
            `${widgetCount} shown`,
        );

        await page
            .getByTestId("lifecycle-search")
            .locator("input")
            .fill("core-grid");
        await expect(page.getByTestId("lifecycle-count")).toContainText(
            "1 shown",
        );
        await page.getByTestId("lifecycle-clear-filters").click();
        await expect(page.getByTestId("lifecycle-count")).toContainText(
            `${widgetCount} shown`,
        );
    });
});
