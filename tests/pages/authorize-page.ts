import { expect, type Page } from "@playwright/test";

export class AuthorizePage {
    constructor(readonly page: Page) {}

    async expectLoaded(): Promise<void> {
        await expect(this.page.getByTestId("auth-heading")).toBeVisible();
        await expect(this.page.getByTestId("auth-persona-admin")).toBeVisible();
    }

    async signIn(): Promise<void> {
        await this.signInAs("admin");
    }

    async signInAs(personaId: string): Promise<void> {
        await this.expectLoaded();
        await this.page.getByTestId(`auth-persona-${personaId}`).click();
        await expect(this.page).not.toHaveURL(/\/auth\//);
    }
}
