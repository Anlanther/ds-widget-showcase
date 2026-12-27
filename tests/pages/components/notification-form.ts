import { type Locator, type Page } from "@playwright/test";

export interface NotificationOptions {
    readonly title?: string;
    readonly message: string;
    readonly variant?: string;
    readonly surface?: string;
}

export class NotificationForm {
    constructor(
        readonly page: Page,
        readonly scope: () => Locator,
    ) {}

    async fill(options: NotificationOptions): Promise<void> {
        if (options.title) {
            await this.scope()
                .getByTestId("sconsole-notify-title")
                .locator("input")
                .fill(options.title);
        }
        await this.scope()
            .getByTestId("sconsole-notify-message")
            .locator("input")
            .fill(options.message);
        if (options.variant) {
            await this.scope()
                .getByTestId("sconsole-notify-variant")
                .getByRole("combobox")
                .click();
            await this.page
                .getByRole("option", { name: options.variant })
                .click();
        }
        if (options.surface) {
            await this.scope()
                .getByTestId("sconsole-notify-surface")
                .getByRole("combobox")
                .click();
            await this.page
                .getByRole("option", { name: options.surface })
                .click();
        }
    }

    async send(options: NotificationOptions): Promise<void> {
        await this.fill(options);
        await this.scope()
            .getByTestId("sconsole-notify-send")
            .locator("button")
            .click();
    }
}
