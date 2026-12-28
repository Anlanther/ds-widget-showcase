import { expect, test } from "../fixtures/app-fixture";
import { APP_URLS } from "../models/url.model";
import { waitForWidgetRemotes } from "../utils/remotes";

test.describe("shell release details", () => {
    test.beforeAll(async () => {
        await waitForWidgetRemotes();
    });

    test("opens on LOCAL and loads development and preview release details", async ({
        page,
        authorizePage,
        shellPage,
    }) => {
        await page.goto(APP_URLS.root);
        await authorizePage.signIn();
        await shellPage.expectAppsDirectory();
        await shellPage.openReleaseDetails();

        const dialog = page.getByRole("dialog", { name: "Release details" });
        await expect(dialog.getByTestId("shell-release-env-badge")).toHaveText(
            "LOCAL",
        );
        await expect(
            dialog.getByTestId("shell-release-build-environment"),
        ).toHaveText("LOCAL");
        await expect(
            dialog.getByTestId("shell-release-local-widget-core-grid"),
        ).toBeVisible();

        await shellPage.selectReleaseEnvironment("DEVELOPMENT");
        await expect(dialog.getByTestId("shell-release-env-badge")).toHaveText(
            "DEVELOPMENT",
        );
        const devRelease = dialog.getByTestId(
            "shell-release-project-showcase-examples",
        );
        await expect(devRelease).toBeVisible();
        await expect(devRelease).toContainText("showcase-examples-1.1.0");
        await expect(devRelease).toContainText("1.1.0");

        await shellPage.selectReleaseEnvironment("PREVIEW");
        await expect(dialog.getByTestId("shell-release-env-badge")).toHaveText(
            "PREVIEW",
        );
        await expect(
            dialog.getByTestId("shell-release-project-issuer-research"),
        ).toContainText("issuer-research-1.2.0");

        await shellPage.selectReleaseEnvironment("LOCAL");
        await expect(dialog.getByTestId("shell-release-env-badge")).toHaveText(
            "LOCAL",
        );
        await expect(
            dialog.getByTestId("shell-release-local-widget-core-grid"),
        ).toBeVisible();

        await shellPage.closeReleaseDetails();
        await shellPage.openReleaseDetails();
        await expect(dialog.getByTestId("shell-release-env-badge")).toHaveText(
            "LOCAL",
        );
    });

    test("Escape and close restore focus to the help button", async ({
        page,
        authorizePage,
        shellPage,
    }) => {
        await page.goto(APP_URLS.root);
        await authorizePage.signIn();
        await shellPage.expectAppsDirectory();

        const helpButton = page.getByRole("button", {
            name: "Help and release details",
        });

        await shellPage.openReleaseDetails();
        await page.keyboard.press("Escape");
        await expect(
            page.getByRole("dialog", { name: "Release details" }),
        ).toHaveCount(0);
        await expect(helpButton).toBeFocused();

        await shellPage.openReleaseDetails();
        await shellPage.closeReleaseDetails();
        await expect(helpButton).toBeFocused();
    });

    test("admins can copy OAuth tokens", async ({
        page,
        authorizePage,
        shellPage,
    }) => {
        await page.addInitScript(() => {
            Object.defineProperty(navigator, "clipboard", {
                configurable: true,
                value: {
                    writeText: async (text: string) => {
                        Reflect.set(globalThis, "__copiedOAuthTokens", text);
                    },
                },
            });
        });
        await page.goto(APP_URLS.root);
        await authorizePage.signIn();
        await shellPage.expectAppsDirectory();
        await shellPage.openReleaseDetails();

        const dialog = page.getByRole("dialog", { name: "Release details" });
        const copyButton = dialog.getByTestId("shell-release-copy-tokens");
        await expect(copyButton).toBeVisible();
        await copyButton.click();

        await expect
            .poll(async () =>
                page.evaluate(() =>
                    Reflect.get(globalThis, "__copiedOAuthTokens"),
                ),
            )
            .toEqual(expect.any(String));
        const copied = await page.evaluate(
            () => Reflect.get(globalThis, "__copiedOAuthTokens") as string,
        );
        const tokens = JSON.parse(copied) as Record<string, unknown>;
        expect(tokens["tokenType"]).toBe("Bearer");
        expect(tokens["clientId"]).toBe("showcase");
        expect(tokens["userId"]).toBe("admin");
        expect(typeof tokens["sessionToken"]).toBe("string");
        expect(typeof tokens["accessToken"]).toBe("string");
        await expect(page.getByText("OAuth tokens copied")).toBeVisible();
        await shellPage.closeReleaseDetails();
    });

    test("non-admins cannot see the copy OAuth tokens action", async ({
        page,
        authorizePage,
        shellPage,
    }) => {
        await page.goto(APP_URLS.root);
        await authorizePage.signInAs("analyst");
        await shellPage.expectAppsDirectory();
        await shellPage.openReleaseDetails();

        const dialog = page.getByRole("dialog", { name: "Release details" });
        await expect(dialog.getByTestId("shell-release-admin")).toHaveCount(0);
        await expect(
            dialog.getByTestId("shell-release-copy-tokens"),
        ).toHaveCount(0);
        await shellPage.closeReleaseDetails();
    });

    test("shows an unavailable message when the admin token endpoint is missing", async ({
        page,
        authorizePage,
        shellPage,
    }) => {
        await page.route("**/api/admin/oauth/tokens", async (route) => {
            await route.fulfill({
                status: 404,
                contentType: "application/json",
                body: JSON.stringify({
                    error: "OAuth tokens are not available for this session.",
                }),
            });
        });
        await page.goto(APP_URLS.root);
        await authorizePage.signIn();
        await shellPage.expectAppsDirectory();
        await shellPage.openReleaseDetails();

        const dialog = page.getByRole("dialog", { name: "Release details" });
        await expect(
            dialog.getByTestId("shell-release-token-unavailable"),
        ).toBeVisible();
        await expect(
            dialog.getByTestId("shell-release-copy-tokens"),
        ).toHaveCount(0);
    });
});
