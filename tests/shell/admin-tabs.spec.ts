import { expect, test } from "../fixtures/app-fixture";
import { APP_URLS } from "../models/url.model";

const NON_ADMIN_PERSONAS = [
    {
        id: "analyst",
        role: "Workspace member",
        groups: ["showcase-members", "analytics"],
    },
    {
        id: "viewer",
        role: "Workspace viewer",
        groups: ["showcase-viewers"],
    },
] as const;

test.describe("admin-only shell tabs", () => {
    test("shows admin tabs and session role groups to workspace admins", async ({
        page,
        authorizePage,
        shellPage,
    }) => {
        await page.goto(APP_URLS.root);
        await authorizePage.signIn();
        await expect(page.getByTestId("apps-heading")).toBeVisible();

        await shellPage.expectAdminTabs(true);
        await shellPage.openUserMenu();
        await shellPage.expectUserMenuSession("Workspace admin", [
            "showcase-admins",
            "design-system",
            "analytics",
        ]);
        await shellPage.closeUserMenu();

        await page.getByTestId("shell-tab-compositions").click();
        await expect(page.getByTestId("composer-heading")).toBeVisible();

        await page.getByTestId("shell-tab-access").click();
        await expect(page.getByTestId("access-heading")).toBeVisible();
        await expect(
            page.getByTestId("access-edit-app-console-lab"),
        ).toBeVisible();

        await page.getByTestId("shell-tab-widget-lifecycle").click();
        await expect(page.getByTestId("lifecycle-heading")).toBeVisible();
    });

    for (const persona of NON_ADMIN_PERSONAS) {
        test(`${persona.id} cannot see or open admin tabs`, async ({
            page,
            authorizePage,
            shellPage,
        }) => {
            await page.goto(APP_URLS.root);
            await authorizePage.signInAs(persona.id);
            await expect(page.getByTestId("apps-heading")).toBeVisible();
            await expect(page.getByTestId("app-card-console-lab")).toHaveCount(
                0,
            );

            await page.goto(APP_URLS.consoleLab);
            await expect(page).toHaveURL(/\/apps$/);
            await expect(page.getByTestId("apps-heading")).toBeVisible();

            await shellPage.expectAdminTabs(false);
            await shellPage.openUserMenu();
            await shellPage.expectUserMenuSession(persona.role, persona.groups);
            await shellPage.closeUserMenu();

            await page.goto(APP_URLS.compositions);
            await expect(page).toHaveURL(/\/apps$/);
            await expect(page.getByTestId("apps-heading")).toBeVisible();

            await page.goto(APP_URLS.access);
            await expect(page).toHaveURL(/\/apps$/);
            await expect(page.getByTestId("apps-heading")).toBeVisible();

            await page.goto(APP_URLS.lifecycle);
            await expect(page).toHaveURL(/\/apps$/);
            await expect(page.getByTestId("apps-heading")).toBeVisible();
        });
    }
});

test.describe("shell user menu", () => {
    test("summarizes session identity in a non-interactive header", async ({
        page,
        authorizePage,
        shellPage,
    }) => {
        await page.goto(APP_URLS.root);
        await authorizePage.signIn();
        await expect(page.getByTestId("apps-heading")).toBeVisible();

        await shellPage.openUserMenu();
        const menu = page.getByRole("menu", { name: "User menu" });
        await shellPage.expectUserMenuSession("Workspace admin", [
            "showcase-admins",
            "design-system",
            "analytics",
        ]);
        const summary = menu.getByTestId("shell-user-summary");
        await expect(summary.locator("ds-avatar")).toBeVisible();
        await expect(summary.locator(".shell__user-avatar")).toHaveAttribute(
            "aria-hidden",
            "true",
        );
        await expect
            .poll(() =>
                summary.evaluate((element) =>
                    element.contains(document.activeElement),
                ),
            )
            .toBe(false);
        await expect(
            menu.getByRole("menuitem", { name: "Workspace admin" }),
        ).toHaveCount(0);
        await expect(
            menu.getByRole("menuitemcheckbox", { name: "Dark mode" }),
        ).toBeVisible();
        await shellPage.closeUserMenu();
    });

    test("dark mode toggle keeps the menu open and reflects its checked state", async ({
        page,
        authorizePage,
        shellPage,
    }) => {
        await page.goto(APP_URLS.root);
        await authorizePage.signIn();
        await expect(page.getByTestId("apps-heading")).toBeVisible();

        await shellPage.openUserMenu();
        const menu = page.getByRole("menu", { name: "User menu" });
        const toggle = menu.getByRole("menuitemcheckbox", {
            name: "Dark mode",
        });
        await expect(toggle).toHaveAttribute("aria-checked", "false");

        await toggle.click();
        await expect(menu).toBeVisible();
        await expect(toggle).toHaveAttribute("aria-checked", "true");
        await expect(page.locator("html")).toHaveAttribute(
            "data-ds-color-scheme",
            "dark",
        );

        await toggle.click();
        await expect(menu).toBeVisible();
        await expect(toggle).toHaveAttribute("aria-checked", "false");
        await expect(page.locator("html")).toHaveAttribute(
            "data-ds-color-scheme",
            "light",
        );
        await shellPage.closeUserMenu();
    });
});
