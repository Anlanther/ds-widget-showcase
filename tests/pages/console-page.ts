import { expect, type Page } from "@playwright/test";
import { APP_URLS } from "../models/url.model";
import {
    NotificationForm,
    type NotificationOptions,
} from "./components/notification-form";

export class ConsolePage {
    readonly notifications: NotificationForm;

    constructor(readonly page: Page) {
        this.notifications = new NotificationForm(page, () => this.widget);
    }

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

    async sendNotification(options: NotificationOptions): Promise<void> {
        await this.notifications.send(options);
    }
}
