import { expect, type Page } from "@playwright/test";

export class AuthorizePage {
    constructor(readonly page: Page) {}

    async expectLoaded(): Promise<void> {
        await expect(
            this.page.getByRole("heading", { name: "Sign in to Showcase" }),
        ).toBeVisible();
        await expect(
            this.page.getByRole("button", { name: /^Continue as / }).first(),
        ).toBeVisible();
    }

    async signIn(): Promise<void> {
        await this.expectLoaded();
        await this.page
            .getByRole("button", { name: "Continue as Avery Admin" })
            .click();
        await expect(this.page).not.toHaveURL(/\/auth\//);
    }
}
