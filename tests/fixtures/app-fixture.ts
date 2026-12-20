import { test as base } from "@playwright/test";
import { AuthorizePage } from "../pages/authorize-page";
import { ShellPage } from "../pages/shell-page";

export const test = base.extend<{
    authorizePage: AuthorizePage;
    shellPage: ShellPage;
}>({
    authorizePage: async ({ page }, use) => {
        await use(new AuthorizePage(page));
    },
    shellPage: async ({ page }, use) => {
        await use(new ShellPage(page));
    },
});

export { expect } from "@playwright/test";
