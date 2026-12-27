import { expect, type Locator, type Page } from "@playwright/test";

export class AppDialog {
    constructor(readonly page: Page) {}

    async createApp(options: {
        readonly name: string;
        readonly description?: string;
        readonly tags?: string;
        readonly category?: string;
    }): Promise<void> {
        await this.page.getByTestId("apps-create").click();
        const dialog = this.page.getByRole("dialog", { name: "Create app" });
        await expect(dialog).toBeVisible();
        await dialog
            .getByTestId("appedit-name")
            .locator("input")
            .fill(options.name);
        await dialog
            .getByTestId("appedit-description")
            .locator("input")
            .fill(options.description ?? "");
        if (options.category) {
            await this.selectCategory(dialog, options.category);
        }
        await dialog
            .getByTestId("appedit-tags")
            .locator("input")
            .fill(options.tags ?? "");
        await dialog.getByTestId("appedit-submit").click();
    }

    async editApp(
        slug: string,
        name: string,
        category?: string,
    ): Promise<void> {
        await this.page.getByTestId(`app-card-edit-${slug}`).click();
        const dialog = this.page.getByRole("dialog", { name: "Edit app" });
        await expect(dialog).toBeVisible();
        await dialog.getByTestId("appedit-name").locator("input").fill(name);
        if (category) {
            await this.selectCategory(dialog, category);
        }
        await dialog.getByTestId("appedit-submit").click();
    }

    private async selectCategory(
        dialog: Locator,
        category: string,
    ): Promise<void> {
        await dialog
            .getByTestId("appedit-category")
            .getByRole("combobox")
            .click();
        await this.page
            .getByRole("option", { name: category, exact: true })
            .click();
    }

    async addWorkspace(name: string): Promise<void> {
        await this.page.getByTestId("wsidebar-add").click();
        const dialog = this.page.getByRole("dialog", { name: "Add workspace" });
        await expect(dialog).toBeVisible();
        await dialog.getByTestId("wsedit-name").locator("input").fill(name);
        await dialog.getByTestId("wsedit-save").click();
    }

    async editWorkspace(name: string): Promise<void> {
        await this.page.getByTestId("wsidebar-edit").click();
        const dialog = this.page.getByRole("dialog", {
            name: "Edit workspace",
        });
        await expect(dialog).toBeVisible();
        await dialog.getByTestId("wsedit-name").locator("input").fill(name);
        await dialog.getByTestId("wsedit-save").click();
    }
}
