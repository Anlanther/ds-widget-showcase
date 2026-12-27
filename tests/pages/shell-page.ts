import { expect, type Page } from "@playwright/test";
import { APP_URLS } from "../models/url.model";

export class ShellPage {
    constructor(readonly page: Page) {}

    async expectAppsDirectory(): Promise<void> {
        await expect(this.page.getByTestId("apps-heading")).toBeVisible();
        await expect(
            this.page.getByTestId("app-card-interopability-test"),
        ).toBeVisible();
    }

    async openMyApps(): Promise<void> {
        await this.page.goto(APP_URLS.appsMyApps);
        await expect(
            this.page.getByTestId("apps-view-my-apps"),
        ).toHaveAttribute("aria-selected", "true");
        await expect(this.page.getByTestId("my-apps-heading")).toBeVisible();
    }

    async openAppsDirectory(): Promise<void> {
        await this.page.goto(APP_URLS.apps);
        await expect(
            this.page.getByTestId("apps-view-directory"),
        ).toHaveAttribute("aria-selected", "true");
        await expect(this.page.getByTestId("apps-heading")).toBeVisible();
    }

    async openBuiltInApp(): Promise<void> {
        await this.page.goto(APP_URLS.apps);
        await this.expectAppsDirectory();
        await this.page.getByTestId("app-card-interopability-test").click();
        await expect(
            this.page
                .getByTestId("sendmsg-root")
                .getByRole("heading", { name: "Send Message" })
                .first(),
        ).toBeVisible();
    }

    async openUserMenu(): Promise<void> {
        await this.page
            .getByRole("button", { name: "Account and display settings" })
            .click();
        await expect(
            this.page.getByRole("menu", { name: "User menu" }),
        ).toBeVisible();
    }

    async closeUserMenu(): Promise<void> {
        await this.page
            .getByRole("button", { name: "Account and display settings" })
            .click();
        await expect(
            this.page.getByRole("menu", { name: "User menu" }),
        ).toHaveCount(0);
    }

    async expectUserMenuSession(
        role: string,
        groups: readonly string[],
    ): Promise<void> {
        const summary = this.page.getByTestId("shell-user-summary");
        await expect(summary).toBeVisible();
        await expect(summary.getByTestId("shell-user-role")).toContainText(
            role,
        );
        for (const group of groups) {
            await expect(
                summary.getByText(group, { exact: true }),
            ).toBeVisible();
        }
        await expect(summary.locator("button, [tabindex]")).toHaveCount(0);
    }

    async expectAdminTabs(visible: boolean): Promise<void> {
        const tabs = [
            this.page.getByTestId("shell-tab-compositions"),
            this.page.getByTestId("shell-tab-widget-lifecycle"),
        ];
        for (const tab of tabs) {
            if (visible) {
                await expect(tab).toBeVisible();
            } else {
                await expect(tab).toHaveCount(0);
            }
        }
    }

    async expectWidgetsLoaded(): Promise<void> {
        await expect(this.page.getByTestId("wframe-root")).toHaveCount(3);
        await expect(this.page.getByTestId("widget-loading")).toHaveCount(0);
        await expect(
            this.page
                .getByTestId("wframe-root")
                .getByRole("heading", { level: 2 }),
        ).toHaveCount(3);
    }
}
