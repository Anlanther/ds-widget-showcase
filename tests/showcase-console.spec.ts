import { test, expect } from "./fixtures/app-fixture";
import { ConsolePage } from "./pages/console-page";
import { APP_URLS } from "./models/url.model";
import { waitForWidgetRemotes } from "./utils/remotes";

test.describe("showcase console", () => {
    test.beforeAll(async () => {
        await waitForWidgetRemotes();
    });

    test("shows a disconnected state in the standalone remote preview", async ({
        page,
    }) => {
        await page.goto(
            "http://localhost:4300/widgets/widgets_showcase_console/",
        );
        await expect(
            page
                .getByRole("heading", { name: "Showcase Console Widget" })
                .first(),
        ).toBeVisible();
        await expect(
            page.getByText("Host commands are unavailable"),
        ).toBeVisible();
        await expect(
            page.getByRole("button", { name: "Open app" }),
        ).toBeDisabled();
    });

    test("places the console and messaging widgets across workspaces", async ({
        page,
        authorizePage,
    }) => {
        const consolePage = new ConsolePage(page);
        await page.goto(APP_URLS.root);
        await authorizePage.signIn();
        await consolePage.openConsoleLab();

        await expect(page.locator("app-widget-frame")).toHaveCount(4);
        await expect(
            page.getByRole("button", { name: /^Console/ }).first(),
        ).toBeVisible();
        await expect(
            page.getByRole("button", { name: /^Activity/ }).first(),
        ).toBeVisible();
    });

    test("opens an app on a selected workspace", async ({
        page,
        authorizePage,
    }) => {
        const consolePage = new ConsolePage(page);
        await page.goto(APP_URLS.root);
        await authorizePage.signIn();
        await consolePage.openConsoleLab();

        await consolePage.selectApp("Interopability Test");
        await consolePage.openApp();
        await expect(page).toHaveURL(/\/interopability-test$/);
        await expect(
            page.getByRole("heading", { name: "Send Message" }).first(),
        ).toBeVisible();

        await page.getByRole("tab", { name: "Console Lab" }).click();
        await consolePage.selectApp("Console Lab");
        await consolePage.selectWorkspace("Activity");
        await consolePage.openApp();

        await expect(page).toHaveURL(/\/console-lab$/);
        await expect(
            page.getByRole("heading", { name: "Send Message" }).first(),
        ).toBeVisible();
        await expect(
            page
                .locator(".ds-nav-list__item")
                .filter({ hasText: "Activity" })
                .first(),
        ).toHaveAttribute("aria-current", "page");
    });

    test("triggers bell and snackbar notifications", async ({
        page,
        authorizePage,
    }) => {
        const consolePage = new ConsolePage(page);
        await page.goto(APP_URLS.root);
        await authorizePage.signIn();
        await consolePage.openConsoleLab();

        const bell = page.getByRole("button", {
            name: "Notifications",
            exact: true,
        });
        await expect(bell).toBeVisible();

        await consolePage.sendNotification({
            title: "Build complete",
            message: "Bell and snackbar message",
        });
        await expect(
            page.getByText("Bell and snackbar message").first(),
        ).toBeVisible();
        const unreadBell = page.getByRole("button", {
            name: "Notifications, 1 unread",
            exact: true,
        });
        await expect(unreadBell).toBeVisible();

        await unreadBell.click();
        const panel = page.getByRole("dialog", { name: "Notifications" });
        await expect(panel).toBeVisible();
        await expect(panel.getByText("Build complete")).toBeVisible();
        await expect(
            panel.getByText("Bell and snackbar message"),
        ).toBeVisible();

        await panel.getByRole("button", { name: "Mark all as read" }).click();
        await expect(
            page.getByRole("button", { name: "Notifications", exact: true }),
        ).toBeVisible();
        await panel
            .getByRole("button", { name: "Close notifications" })
            .click();
        await expect(panel).toBeHidden();

        await consolePage.sendNotification({
            message: "Snackbar only message",
            surface: "Snackbar only",
        });
        await expect(
            page.getByText("Snackbar only message").first(),
        ).toBeVisible();
        await expect(
            page.getByRole("button", { name: "Notifications", exact: true }),
        ).toBeVisible();
    });

    test("blocks navigation while locked and resumes after unlock", async ({
        page,
        authorizePage,
    }) => {
        const consolePage = new ConsolePage(page);
        await page.goto(APP_URLS.root);
        await authorizePage.signIn();
        await consolePage.openConsoleLab();

        await consolePage.setNavigationLock(true);
        await expect(consolePage.lockStatus).toBeVisible();

        await page.getByRole("tab", { name: "Apps", exact: true }).click();
        await expect(
            page
                .getByText("Navigation is locked by the showcase host.")
                .first(),
        ).toBeVisible();
        await expect(page).toHaveURL(/\/console-lab$/);

        await page
            .locator(".ds-nav-list__item")
            .filter({ hasText: "Activity" })
            .first()
            .click();
        await expect(
            page.getByRole("heading", { name: "Showcase Console" }).first(),
        ).toBeVisible();
        await expect(
            page
                .locator(".ds-nav-list__item")
                .filter({ hasText: "Console" })
                .first(),
        ).toHaveAttribute("aria-current", "page");

        await page.goBack();
        await expect(page).toHaveURL(/\/console-lab$/);

        await consolePage.selectApp("Console Lab");
        await consolePage.selectWorkspace("Activity");
        await consolePage.openApp();
        await expect(page).toHaveURL(/\/console-lab$/);
        await expect(
            consolePage.widget.locator("ds-banner").filter({
                hasText: "Navigation is locked",
            }),
        ).toBeVisible();

        await consolePage.setNavigationLock(false);
        await expect(consolePage.lockStatus).toBeHidden();
        await consolePage.openApp();
        await expect(
            page
                .locator(".ds-nav-list__item")
                .filter({ hasText: "Activity" })
                .first(),
        ).toHaveAttribute("aria-current", "page");
        await expect(
            page.getByRole("heading", { name: "Send Message" }).first(),
        ).toBeVisible();
    });
});
