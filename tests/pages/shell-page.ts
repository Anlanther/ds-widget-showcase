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
