import { expect, test } from "../fixtures/app-fixture";
import {
    countCompositionPlacements,
    countLifecycleRecords,
} from "../utils/configuration-fixtures";
import { waitForWidgetRemotes } from "../utils/remotes";

test.describe("widget lifecycle console", () => {
    test.describe.configure({ timeout: 180000 });

    test.beforeAll(async () => {
        await waitForWidgetRemotes();
    });

    test("shows lifecycle, usage and consolidation signals after widgets render", async ({
        page,
        authorizePage,
        workspacePage,
        lifecyclePage,
    }) => {
        const widgetCount = countLifecycleRecords();
        const securitySearchCompositions =
            countCompositionPlacements("security-search");
        expect(securitySearchCompositions).toBeGreaterThan(0);

        await workspacePage.openResearchWorkspace(authorizePage, "analyst");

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

        await lifecyclePage.selectDomain("core");
        await lifecyclePage.selectCapabilityGroup("Messaging");
        await expect(page.getByTestId("lifecycle-count")).toContainText(
            "3 shown",
        );
        await lifecyclePage.selectDomain("investment-research");
        await expect(
            page.getByTestId("lifecycle-capability-group-filter"),
        ).toContainText("All capability groups");
        await expect(page.getByTestId("lifecycle-count")).toContainText(
            "2 shown",
        );
        await lifecyclePage.clearFilters();
        await expect(page.getByTestId("lifecycle-count")).toContainText(
            `${widgetCount} shown`,
        );

        await lifecyclePage.search("core-grid");
        await expect(page.getByTestId("lifecycle-count")).toContainText(
            "1 shown",
        );
        await lifecyclePage.clearFilters();
        await expect(page.getByTestId("lifecycle-count")).toContainText(
            `${widgetCount} shown`,
        );
    });

    test("groups the widget picker by capability group and searches group names", async ({
        authorizePage,
        workspacePage,
    }) => {
        await workspacePage.openResearchWorkspace(authorizePage, "admin");

        await workspacePage.widgetMenu.open();
        const results = workspacePage.widgetMenu.results;
        await expect(
            results.getByRole("heading", { name: /Issuer research/ }),
        ).toBeVisible();
        await expect(
            results.getByRole("heading", { name: /Portfolio analysis/ }),
        ).toBeVisible();
        await expect(
            results.getByTestId("wmenu-add-security-search"),
        ).toBeVisible();

        await workspacePage.widgetMenu.search("Issuer research");
        await expect(
            results.getByTestId("wmenu-add-security-search"),
        ).toBeVisible();
        await expect(
            results.getByTestId("wmenu-add-credit-ratings"),
        ).toBeVisible();
        await expect(results.getByTestId("wmenu-add-core-grid")).toHaveCount(0);
    });
});
