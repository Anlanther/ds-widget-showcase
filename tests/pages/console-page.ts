import { expect, type Page } from "@playwright/test";
import { APP_URLS } from "../models/url.model";

export class ConsolePage {
    constructor(readonly page: Page) {}

    get widget() {
        return this.page.getByTestId("sconsole-root");
    }

    get lockStatus() {
        return this.page.getByTestId("shell-lock-status");
    }

    async openConsoleLab(): Promise<void> {
        await this.page.goto(APP_URLS.apps);
        await this.page.getByTestId("app-card-console-lab").click();
        await expect(
            this.widget
                .getByRole("heading", { name: "Showcase Console" })
                .first(),
        ).toBeVisible();
        await expect(this.page.getByTestId("widget-loading")).toHaveCount(0);
    }

    async selectApp(name: string): Promise<void> {
        await this.widget
            .getByTestId("sconsole-app")
            .getByRole("combobox")
            .click();
        await this.page.getByRole("option", { name }).click();
    }

    async selectWorkspace(name: string): Promise<void> {
        await this.widget
            .getByTestId("sconsole-workspace")
            .getByRole("combobox")
            .click();
        await this.page.getByRole("option", { name }).click();
    }

    async openApp(): Promise<void> {
        await this.widget
            .getByTestId("sconsole-open-app")
            .locator("button")
            .click();
    }

    async setNavigationLock(locked: boolean): Promise<void> {
        const toggle = this.widget
            .getByTestId("sconsole-lock")
            .getByRole("switch");
        if ((await toggle.getAttribute("aria-checked")) !== String(locked)) {
            await toggle.click();
        }
    }

    async sendNotification(options: {
        readonly title?: string;
        readonly message: string;
        readonly variant?: string;
        readonly surface?: string;
    }): Promise<void> {
        if (options.title) {
            await this.widget
                .getByTestId("sconsole-notify-title")
                .locator("input")
                .fill(options.title);
        }
        await this.widget
            .getByTestId("sconsole-notify-message")
            .locator("input")
            .fill(options.message);
        if (options.variant) {
            await this.widget
                .getByTestId("sconsole-notify-variant")
                .getByRole("combobox")
                .click();
            await this.page
                .getByRole("option", { name: options.variant })
                .click();
        }
        if (options.surface) {
            await this.widget
                .getByTestId("sconsole-notify-surface")
                .getByRole("combobox")
                .click();
            await this.page
                .getByRole("option", { name: options.surface })
                .click();
        }
        await this.widget
            .getByTestId("sconsole-notify-send")
            .locator("button")
            .click();
    }
}
