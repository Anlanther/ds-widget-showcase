import { expect, type Page } from "@playwright/test";
import { APP_URLS } from "../models/url.model";

export class ConsolePage {
    constructor(readonly page: Page) {}

    get widget() {
        return this.page.locator("app-showcase-console");
    }

    get lockStatus() {
        return this.page.locator(".shell__lock-status");
    }

    async openConsoleLab(): Promise<void> {
        await this.page.goto(APP_URLS.apps);
        await this.page
            .getByRole("button", { name: "Open Console Lab" })
            .click();
        await expect(
            this.page.getByRole("heading", { name: "Showcase Console" }).first(),
        ).toBeVisible();
        await expect(
            this.page.getByText("Loading widget remote..."),
        ).toHaveCount(0);
    }

    async selectApp(name: string): Promise<void> {
        await this.widget.getByRole("combobox", { name: "App" }).click();
        await this.page.getByRole("option", { name }).click();
    }

    async selectWorkspace(name: string): Promise<void> {
        await this.widget.getByRole("combobox", { name: "Workspace" }).click();
        await this.page.getByRole("option", { name }).click();
    }

    async openApp(): Promise<void> {
        await this.widget.getByRole("button", { name: "Open app" }).click();
    }

    async setNavigationLock(locked: boolean): Promise<void> {
        const toggle = this.widget.getByRole("switch", {
            name: "Block navigation",
        });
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
                .getByLabel("Title (optional)")
                .fill(options.title);
        }
        await this.widget.getByLabel("Message").fill(options.message);
        if (options.variant) {
            await this.widget
                .getByRole("combobox", { name: "Variant" })
                .click();
            await this.page.getByRole("option", { name: options.variant }).click();
        }
        if (options.surface) {
            await this.widget
                .getByRole("combobox", { name: "Surface" })
                .click();
            await this.page.getByRole("option", { name: options.surface }).click();
        }
        await this.widget
            .getByRole("button", { name: "Send notification" })
            .click();
    }
}
