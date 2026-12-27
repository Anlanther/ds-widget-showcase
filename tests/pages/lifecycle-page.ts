import { expect, type Page } from "@playwright/test";
import { APP_URLS } from "../models/url.model";

export class LifecyclePage {
    constructor(readonly page: Page) {}

    async open(): Promise<void> {
        await this.page.goto(APP_URLS.lifecycle);
        await expect(this.page.getByTestId("lifecycle-heading")).toBeVisible();
    }

    async selectDomain(domain: string): Promise<void> {
        await this.page
            .getByTestId("lifecycle-domain-filter")
            .getByRole("combobox")
            .click();
        await this.page
            .getByRole("option", { name: domain, exact: true })
            .click();
    }

    async selectCapabilityGroup(group: string): Promise<void> {
        await this.page
            .getByTestId("lifecycle-capability-group-filter")
            .getByRole("combobox")
            .click();
        await this.page
            .getByRole("option", { name: group, exact: true })
            .click();
    }

    async search(text: string): Promise<void> {
        await this.page
            .getByTestId("lifecycle-search")
            .locator("input")
            .fill(text);
    }

    async clearFilters(): Promise<void> {
        await this.page.getByTestId("lifecycle-clear-filters").click();
    }
}
