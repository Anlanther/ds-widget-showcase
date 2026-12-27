import { expect, request, test } from "@playwright/test";

const rawBasePath =
    process.env["DEPLOY_BASE_PATH"] ?? "/ds-widget-showcase/storybook/";
const basePath = rawBasePath.endsWith("/") ? rawBasePath : `${rawBasePath}/`;
const STORYBOOK_PAGES_URL = `http://localhost:4175${basePath}`;

interface StorybookEntry {
    readonly id: string;
    readonly type: string;
    readonly title?: string;
    readonly name?: string;
}

const CORE_GRID_STORY_TITLE = "Widgets/Core/Data Display/Core Grid";
const CORE_GRID_RESIZABLE_STORY_ID =
    "widgets-core-data-display-core-grid--resizable-widget-frame";

interface StorybookIndex {
    readonly entries: Readonly<Record<string, StorybookEntry>>;
}

let stories: readonly StorybookEntry[] = [];
let documentationEntries: readonly StorybookEntry[] = [];

test.describe("storybook deployment build", () => {
    test.beforeAll(async () => {
        const context = await request.newContext();
        try {
            const response = await context.get(`${STORYBOOK_PAGES_URL}index.json`);
            expect(response.ok()).toBeTruthy();
            const index = (await response.json()) as StorybookIndex;
            const entries = Object.values(index.entries);
            stories = entries.filter((entry) => entry.type === "story");
            documentationEntries = entries.filter(
                (entry) => entry.type === "docs",
            );
            expect(stories.length).toBeGreaterThan(0);
            expect(documentationEntries.length).toBeGreaterThan(0);
        } finally {
            await context.dispose();
        }
    });

    test("manager loads at the deployment base path", async ({ page }) => {
        const pageErrors: string[] = [];
        page.on("pageerror", (error) => pageErrors.push(error.message));
        await page.goto(STORYBOOK_PAGES_URL);
        await expect(
            page.locator("iframe#storybook-preview-iframe"),
        ).toBeVisible({ timeout: 30000 });
        expect(pageErrors).toEqual([]);
    });

    test("core grid stories and generated docs are indexed", () => {
        expect(
            stories.some(
                (entry) =>
                    entry.title === CORE_GRID_STORY_TITLE &&
                    entry.id === CORE_GRID_RESIZABLE_STORY_ID,
            ),
        ).toBe(true);
        expect(
            documentationEntries.some(
                (entry) => entry.title === CORE_GRID_STORY_TITLE,
            ),
        ).toBe(true);
    });

    test("core grid resizable widget frame story renders", async ({ page }) => {
        const pageErrors: string[] = [];
        page.on("pageerror", (error) => pageErrors.push(error.message));
        await page.goto(
            `${STORYBOOK_PAGES_URL}iframe.html?id=${encodeURIComponent(CORE_GRID_RESIZABLE_STORY_ID)}&viewMode=story`,
            { waitUntil: "load" },
        );
        await expect(page.getByTestId("wframe-root")).toBeVisible({
            timeout: 30000,
        });
        await expect(page.getByTestId("core-grid-root")).toBeVisible();
        expect(pageErrors).toEqual([]);
    });

    test("every story renders without errors", async ({ browser }) => {
        test.setTimeout(240000);
        const context = await browser.newContext({
            viewport: { width: 1440, height: 900 },
        });
        const failures: string[] = [];
        try {
            for (const story of stories) {
                const page = await context.newPage();
                const errors: string[] = [];
                page.on("pageerror", (error) =>
                    errors.push(`pageerror: ${error.message}`),
                );
                page.on("console", (message) => {
                    if (message.type() === "error") {
                        errors.push(`console: ${message.text()}`);
                    }
                });
                try {
                    const response = await page.goto(
                        `iframe.html?id=${encodeURIComponent(story.id)}&viewMode=story`,
                        { waitUntil: "load" },
                    );
                    if (!response || !response.ok()) {
                        errors.push(
                            `HTTP ${response ? response.status() : "no response"}`,
                        );
                    }
                    await page.waitForFunction(
                        () => {
                            const root = document.querySelector("#storybook-root");
                            return root !== null && root.childElementCount > 0;
                        },
                        undefined,
                        { timeout: 15000 },
                    );
                } catch (error: unknown) {
                    errors.push(
                        error instanceof Error ? error.message : String(error),
                    );
                }
                if (errors.length > 0) {
                    failures.push(`${story.id}: ${errors.join(" | ")}`);
                }
                await page.close();
            }
        } finally {
            await context.close();
        }
        expect(failures, failures.join("\n")).toEqual([]);
    });
});
