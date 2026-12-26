import { request, test as base } from "@playwright/test";
import { AuthorizePage } from "../pages/authorize-page";
import { CompositionsPage } from "../pages/compositions-page";
import { LifecyclePage } from "../pages/lifecycle-page";
import { ShellPage } from "../pages/shell-page";
import { WorkspacePage } from "../pages/workspace-page";

const LOCAL_BACKEND_URL =
    process.env["LOCAL_BACKEND_URL"] ?? "http://localhost:4400";

async function resetBackendState(): Promise<void> {
    const context = await request.newContext();
    try {
        const response = await context.post(
            `${LOCAL_BACKEND_URL}/api/dev/reset`,
        );
        if (!response.ok()) {
            throw new Error(
                `Could not reset local backend state: ${response.status()} ${await response.text()}`,
            );
        }
    } finally {
        await context.dispose();
    }
}

export const test = base.extend<{
    _resetBackend: void;
    authorizePage: AuthorizePage;
    shellPage: ShellPage;
    workspacePage: WorkspacePage;
    compositionsPage: CompositionsPage;
    lifecyclePage: LifecyclePage;
}>({
    _resetBackend: [
        async ({ page }, use) => {
            void page;
            await resetBackendState();
            await use();
        },
        { auto: true },
    ],
    authorizePage: async ({ page }, use) => {
        await use(new AuthorizePage(page));
    },
    shellPage: async ({ page }, use) => {
        await use(new ShellPage(page));
    },
    workspacePage: async ({ page }, use) => {
        await use(new WorkspacePage(page));
    },
    compositionsPage: async ({ page }, use) => {
        await use(new CompositionsPage(page));
    },
    lifecyclePage: async ({ page }, use) => {
        await use(new LifecyclePage(page));
    },
});

export { expect } from "@playwright/test";
