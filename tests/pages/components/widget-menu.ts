import { expect, type Page } from "@playwright/test";

export class WidgetMenu {
    constructor(readonly page: Page) {}

    get results() {
        return this.page.getByTestId("wmenu-results");
    }

    async open(): Promise<void> {
        await this.page.getByTestId("wsidebar-widgets-toggle").click();
        await expect(this.page.getByTestId("wmenu-root")).toBeVisible();
    }

    async close(): Promise<void> {
        await this.page.getByTestId("wmenu-close").click();
        await expect(this.page.getByTestId("wmenu-root")).toHaveCount(0);
    }

    async search(text: string): Promise<void> {
        await this.page
            .getByTestId("wmenu-search")
            .locator("input")
            .fill(text);
    }

    async add(widgetType: string): Promise<void> {
        await this.open();
        await this.page.getByTestId(`wmenu-add-${widgetType}`).click();
        await this.close();
    }
}
