import { test, expect } from "../fixtures/app-fixture";
import { APP_URLS } from "../models/url.model";
import { waitForWidgetRemotes } from "../utils/remotes";

test.describe("showcase visual baseline", () => {
    test.describe.configure({ mode: "serial" });

    test.beforeAll(async () => {
        await waitForWidgetRemotes();
    });

    test("authorize page", async ({ page, authorizePage }) => {
        await page.goto(APP_URLS.root);
        await expect(page).toHaveURL(/\/auth\/authorize/);
        await authorizePage.expectLoaded();
        await expect(page).toHaveScreenshot("authorize.png", {
            fullPage: true,
        });
    });

    test("apps directory", async ({ page, authorizePage, shellPage }) => {
        await page.goto(APP_URLS.root);
        await authorizePage.signIn();
        await shellPage.expectAppsDirectory();
        await expect(page).toHaveScreenshot("apps-directory.png", {
            fullPage: true,
        });
    });

    test("my apps", async ({ page, authorizePage, shellPage }) => {
        await page.goto(APP_URLS.root);
        await authorizePage.signIn();
        await shellPage.openMyApps();
        await expect(page).toHaveScreenshot("my-apps.png", {
            fullPage: true,
        });
    });

    test("interopability workspace", async ({
        page,
        authorizePage,
        shellPage,
    }) => {
        await page.goto(APP_URLS.root);
        await authorizePage.signIn();
        await shellPage.openBuiltInApp();
        await shellPage.expectWidgetsLoaded();
        await expect(page).toHaveScreenshot("interopability-workspace.png", {
            fullPage: true,
        });
    });

    test("console lab workspace", async ({ page, authorizePage }) => {
        await page.goto(APP_URLS.root);
        await authorizePage.signIn();
        await page.goto(APP_URLS.consoleLab);
        await expect(
            page
                .getByTestId("sconsole-root")
                .getByRole("heading", { name: "Showcase Console" })
                .first(),
        ).toBeVisible();
        await expect(page.getByTestId("widget-loading")).toHaveCount(0);
        await expect(page).toHaveScreenshot("console-lab-workspace.png", {
            fullPage: true,
        });
    });
});
