import { expect, test } from "../fixtures/app-fixture";
import { APP_URLS } from "../models/url.model";
import { waitForWidgetRemotes } from "../utils/remotes";

test.describe("trading execution example", () => {
    test.beforeAll(async () => {
        await waitForWidgetRemotes();
    });

    test("admin opens the trading execution app and reviews the order blotter", async ({
        page,
        authorizePage,
    }) => {
        await page.goto(APP_URLS.root);
        await authorizePage.signIn();
        await expect(page.getByTestId("apps-heading")).toBeVisible();

        await page.getByTestId("app-card-trading-execution").click();
        await expect(
            page.getByTestId("shell-tab-trading-execution"),
        ).toBeVisible();
        await expect(page.getByTestId("widget-loading")).toHaveCount(0);

        const blotter = page.locator('[data-test="ordblot-root"]:visible');
        await expect(blotter).toBeVisible();
        await expect(blotter.getByTestId("ordblot-summary")).toContainText(
            "8 orders",
            { timeout: 15000 },
        );
        await expect(blotter.getByTestId("ordblot-ref-ord-1001")).toContainText(
            "ORD-2026-1001",
        );
        await expect(
            blotter.getByTestId("ordblot-inst-ord-1002"),
        ).toContainText("GLBX");
    });
});
