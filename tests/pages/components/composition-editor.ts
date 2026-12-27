import { expect, type Page } from "@playwright/test";

export class CompositionEditor {
    constructor(readonly page: Page) {}

    get root() {
        return this.page.getByTestId("compedit-root");
    }

    async open(): Promise<void> {
        await expect(this.root).toBeVisible();
    }

    async selectWorkspace(name: string): Promise<void> {
        await this.root
            .getByTestId("compedit-workspace-select")
            .getByRole("button", { name })
            .click();
    }

    async addWidget(search: string, widgetType: string): Promise<void> {
        await this.root
            .getByTestId("compcat-search")
            .locator("input")
            .fill(search);
        await expect(
            this.root.getByTestId(`compcat-result-${widgetType}`),
        ).toBeVisible();
        const add = this.root.getByTestId(`compcat-add-${widgetType}`);
        await expect(add).toBeEnabled();
        await add.click();
    }

    async save(): Promise<void> {
        await this.root.getByTestId("compedit-save").click();
    }

    async publish(workflowId: string, revision: number, reason: string): Promise<void> {
        await this.root
            .getByTestId("compedit-publish-reason")
            .locator("input")
            .fill(reason);
        await this.root.getByTestId("compedit-publish").click();
        await expect(this.page.getByTestId("composer-status")).toContainText(
            `Published ${workflowId} revision ${revision} to development (publication ${revision})`,
        );
    }
}
