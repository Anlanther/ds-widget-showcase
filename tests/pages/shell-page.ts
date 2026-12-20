import { expect, type Page } from "@playwright/test";
import { APP_URLS } from "../models/url.model";

export class ShellPage {
    constructor(readonly page: Page) {}

    async expectAppsDirectory(): Promise<void> {
        await expect(
            this.page.getByRole("heading", { name: "App directory" }),
        ).toBeVisible();
        await expect(
            this.page.getByRole("button", { name: /^Open / }).first(),
        ).toBeVisible();
    }

    async openMyApps(): Promise<void> {
        await this.page.goto(APP_URLS.myApps);
        await expect(
            this.page.getByRole("heading", { name: "Your apps" }),
        ).toBeVisible();
    }

    async openBuiltInApp(): Promise<void> {
        await this.page.goto(APP_URLS.apps);
        await this.expectAppsDirectory();
        await this.page
            .getByRole("button", { name: "Open Interopability Test" })
            .click();
        await expect(
            this.page.getByRole("heading", { name: "Send Message" }).first(),
        ).toBeVisible();
    }

    async expectWidgetsLoaded(): Promise<void> {
        await expect(this.page.locator("app-widget-frame")).toHaveCount(3);
        await expect(
            this.page.getByText("Loading widget remote..."),
        ).toHaveCount(0);
        await expect(
            this.page
                .locator("app-widget-frame")
                .getByRole("heading", { level: 2 }),
        ).toHaveCount(3);
    }
}
