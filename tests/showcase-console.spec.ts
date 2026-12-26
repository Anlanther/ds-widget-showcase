import { test, expect } from "./fixtures/app-fixture";
import { ConsolePage } from "./pages/console-page";
import { APP_URLS } from "./models/url.model";
import { waitForWidgetRemotes } from "./utils/remotes";

test.describe("showcase console", () => {
    test.beforeAll(async () => {
        await waitForWidgetRemotes([
            "widgets_showcase_console",
            "widgets_send_message",
            "widgets_receive_message",
            "widgets_message_logger",
        ]);
    });

    test("places the console and messaging widgets across workspaces", async ({
        page,
        authorizePage,
    }) => {
        const consolePage = new ConsolePage(page);
        await page.goto(APP_URLS.root);
        await authorizePage.signIn();
        await consolePage.openConsoleLab();

        await expect(page.getByTestId("wframe-root")).toHaveCount(4);
        await expect(page.getByTestId("wsidebar-nav-console")).toBeVisible();
        await expect(page.getByTestId("wsidebar-nav-activity")).toBeVisible();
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
            page
                .locator('[data-test="sendmsg-root"]:visible')
                .getByRole("heading", { name: "Send Message" })
                .first(),
        ).toBeVisible();

        await page.getByTestId("shell-tab-console-lab").click();
        await consolePage.selectApp("Console Lab");
        await consolePage.selectWorkspace("Activity");
        await consolePage.openApp();

        await expect(page).toHaveURL(/\/console-lab$/);
        await expect(
            page
                .locator('[data-test="sendmsg-root"]:visible')
                .getByRole("heading", { name: "Send Message" })
                .first(),
        ).toBeVisible();
        await expect(page.getByTestId("wsidebar-nav-activity")).toHaveAttribute(
            "aria-current",
            "page",
        );
    });

    test("triggers bell and snackbar notifications", async ({
        page,
        authorizePage,
    }) => {
        const consolePage = new ConsolePage(page);
        await page.goto(APP_URLS.root);
        await authorizePage.signIn();
        await consolePage.openConsoleLab();

        const bell = page.getByTestId("notif-bell").locator("button");
        await expect(bell).toBeVisible();
        await expect(bell).toHaveAttribute("aria-label", "Notifications");

        await consolePage.sendNotification({
            title: "Build complete",
            message: "Bell and snackbar message",
        });
        await expect(
            page.getByText("Bell and snackbar message").first(),
        ).toBeVisible();
        await expect(bell).toHaveAttribute(
            "aria-label",
            "Notifications, 1 unread",
        );

        await bell.click();
        const panel = page.getByTestId("notif-panel");
        await expect(panel).toBeVisible();
        await expect(panel.getByText("Build complete")).toBeVisible();
        await expect(
            panel.getByText("Bell and snackbar message"),
        ).toBeVisible();

        await panel
            .getByTestId("notif-mark-all-read")
            .locator("button")
            .click();
        await expect(bell).toHaveAttribute("aria-label", "Notifications");
        await panel.getByTestId("notif-close").locator("button").click();
        await expect(panel).toBeHidden();

        await consolePage.sendNotification({
            message: "Snackbar only message",
            surface: "Snackbar only",
        });
        await expect(
            page.getByText("Snackbar only message").first(),
        ).toBeVisible();
        await expect(bell).toHaveAttribute("aria-label", "Notifications");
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

        await page.getByTestId("shell-tab-apps").click();
        await expect(
            page
                .getByText("Navigation is locked by the showcase host.")
                .first(),
        ).toBeVisible();
        await expect(page).toHaveURL(/\/console-lab$/);

        await page.getByTestId("wsidebar-nav-activity").click();
        await expect(
            page.getByTestId("sconsole-root").getByRole("heading", {
                name: "Showcase Console",
            }),
        ).toBeVisible();
        await expect(page.getByTestId("wsidebar-nav-console")).toHaveAttribute(
            "aria-current",
            "page",
        );

        await page.goBack();
        await expect(page).toHaveURL(/\/console-lab$/);

        await consolePage.selectApp("Console Lab");
        await consolePage.selectWorkspace("Activity");
        await consolePage.openApp();
        await expect(page).toHaveURL(/\/console-lab$/);
        await expect(
            consolePage.widget.getByTestId("sconsole-status").filter({
                hasText: "Navigation is locked",
            }),
        ).toBeVisible();

        await consolePage.setNavigationLock(false);
        await expect(consolePage.lockStatus).toBeHidden();
        await consolePage.openApp();
        await expect(page.getByTestId("wsidebar-nav-activity")).toHaveAttribute(
            "aria-current",
            "page",
        );
        await expect(
            page
                .locator('[data-test="sendmsg-root"]:visible')
                .getByRole("heading", { name: "Send Message" })
                .first(),
        ).toBeVisible();
    });
});
