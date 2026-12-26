import { expect, test } from "./fixtures/app-fixture";
import { APP_URLS } from "./models/url.model";
import { waitForWidgetRemotes } from "./utils/remotes";

test.describe("capability grouped widget menu", () => {
    test.describe.configure({ timeout: 180000 });

    test.beforeAll(async () => {
        await waitForWidgetRemotes();
    });

    test("groups the widget picker by capability group and searches group names", async ({
        page,
        authorizePage,
    }) => {
        await page.goto(APP_URLS.root);
        await authorizePage.signIn();
        await page.getByTestId("app-card-research-workspace").click();
        await expect(
            page.getByTestId("shell-tab-research-workspace"),
        ).toBeVisible();
        await expect(
            page.locator('[data-test="secsearch-root"]:visible'),
        ).toBeVisible();

        await page.getByTestId("wsidebar-widgets-toggle").click();
        const results = page.getByTestId("wmenu-results");
        await expect(
            results.getByRole("heading", { name: /Issuer research/ }),
        ).toBeVisible();
        await expect(
            results.getByRole("heading", { name: /Portfolio analysis/ }),
        ).toBeVisible();
        await expect(
            results.getByTestId("wmenu-add-security-search"),
        ).toBeVisible();

        await page
            .getByTestId("wmenu-search")
            .locator("input")
            .fill("Issuer research");
        await expect(
            results.getByTestId("wmenu-add-security-search"),
        ).toBeVisible();
        await expect(
            results.getByTestId("wmenu-add-credit-ratings"),
        ).toBeVisible();
        await expect(results.getByTestId("wmenu-add-core-grid")).toHaveCount(0);
    });
});
