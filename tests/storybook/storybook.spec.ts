import { expect, request, test, type ConsoleMessage } from "@playwright/test";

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

const GRID_DEMO_STORY_TITLE = "Widgets/Core/Data Display/Grid Demo";
const GRID_DEMO_RESIZABLE_STORY_ID =
    "widgets-core-data-display-grid-demo--resizable-widget-frame";
const CHART_DEMO_DIALOG_CONTEXT_STORY_ID =
    "widgets-core-data-display-chart-demo--dialog-context";
const CORE_DOC_VIEWER_PDF_STORY_ID =
    "widgets-core-data-display-core-doc-viewer--dialog-context-pdf";

const WIDGET_KIT_STORY_TITLES = [
    "Widget Kit/Chat/Message List",
    "Widget Kit/Chat/Date Divider",
    "Widget Kit/Chart/Chart",
    "Widget Kit/Grid/Status Cell",
    "Widget Kit/Grid/Overlays",
] as const;

const WIDGET_STORY_TITLES = [
    GRID_DEMO_STORY_TITLE,
    "Widgets/Core/Collaboration/Core Chat",
    "Widgets/Core/Data Discovery/Core Filter",
    "Widgets/Core/Data Display/Chart Demo",
    "Widgets/Core/Data Display/Core Doc Viewer",
    "Widgets/Core/Diagnostics/Showcase Console",
    "Widgets/Core/Messaging/Message Logger",
    "Widgets/Core/Messaging/Receive Message",
    "Widgets/Core/Messaging/Send Message",
] as const;

const SHOWCASE_STORY_TITLES = [
    "Showcase/Access/Access Editor Dialog",
    "Showcase/Apps/App Card",
    "Showcase/Apps/App Editor Dialog",
    "Showcase/Apps/Apps Directory",
    "Showcase/Apps/My Apps",
    "Showcase/Auth/Auth Callback Page",
    "Showcase/Auth/Authorize Page",
    "Showcase/Shell/Notification Center",
    "Showcase/Shell/Notification Panel",
    "Showcase/Shell/Release Details",
    "Showcase/Shell/Release Details Panel",
    "Showcase/Shell/Shell App Tab",
    "Showcase/Shell/Shell Tabs",
    "Showcase/Shell/User Menu",
    "Showcase/Widget Lifecycle/Adoption Card",
    "Showcase/Widget Lifecycle/Consolidation Card",
    "Showcase/Widget Lifecycle/Detail",
    "Showcase/Widget Lifecycle/Inventory",
    "Showcase/Widget Lifecycle/Lifecycle Card",
    "Showcase/Widget Lifecycle/Metrics",
    "Showcase/Widget Lifecycle/Ownership Card",
    "Showcase/Widget Lifecycle/Page",
    "Showcase/Widget Lifecycle/Retirement Card",
    "Showcase/Widget Lifecycle/Toolbar",
    "Showcase/Widget Lifecycle/Usage Card",
    "Showcase/Workbench/Channel Selector",
    "Showcase/Workbench/Remote Widget",
    "Showcase/Workbench/Widget Dialog Close Confirm",
    "Showcase/Workbench/Widget Dialog Host",
    "Showcase/Workbench/Widget Dialog Window",
    "Showcase/Workbench/Widget Editor Dialog",
    "Showcase/Workbench/Widget Menu",
    "Showcase/Workbench/Workspace Compact Bar",
    "Showcase/Workbench/Workspace Delete Dialog",
    "Showcase/Workbench/Workspace Drawer",
    "Showcase/Workbench/Workspace Editor Dialog",
    "Showcase/Workbench/Workspace Grid",
    "Showcase/Workbench/Workspace Grid Canvas",
    "Showcase/Workbench/Workspace Grid Stack",
    "Showcase/Workbench/Workspace Page",
    "Showcase/Workbench/Workspace Sidebar",
    "Showcase/Workbench/Workspace Widget Slot",
] as const;

const SHOWCASE_DIALOG_STORY_TITLES: readonly string[] = [
    "Showcase/Access/Access Editor Dialog",
    "Showcase/Apps/App Editor Dialog",
    "Showcase/Workbench/Widget Editor Dialog",
    "Showcase/Workbench/Workspace Delete Dialog",
    "Showcase/Workbench/Workspace Editor Dialog",
];

const REQUIRED_WIDGET_STORY_NAMES = [
    "Resizable Widget Frame",
    "Window Frame",
    "Loading Workspace",
    "Loading Window",
    "Loading Preview",
    "Loading Content",
    "Mock Data",
    "Error Workspace",
    "Error Window",
    "Content Error",
] as const;

const ADDITIONAL_WIDGET_STORY_NAMES: Readonly<
    Record<string, readonly string[]>
> = {
    [GRID_DEMO_STORY_TITLE]: ["Loading Action", "Action Error"],
    "Widgets/Core/Collaboration/Core Chat": ["Loading Action", "Action Error"],
    "Widgets/Core/Diagnostics/Showcase Console": ["Action Error"],
};

interface StorybookIndex {
    readonly entries: Readonly<Record<string, StorybookEntry>>;
}

let stories: readonly StorybookEntry[] = [];
let documentationEntries: readonly StorybookEntry[] = [];

test.describe("storybook deployment build", () => {
    test.beforeAll(async () => {
        const context = await request.newContext();
        try {
            const response = await context.get(
                `${STORYBOOK_PAGES_URL}index.json`,
            );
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

    test("widget stories and generated docs are indexed", () => {
        expect(
            stories.some(
                (entry) =>
                    entry.title === GRID_DEMO_STORY_TITLE &&
                    entry.id === GRID_DEMO_RESIZABLE_STORY_ID,
            ),
        ).toBe(true);
        for (const title of WIDGET_STORY_TITLES) {
            for (const storyName of [
                ...REQUIRED_WIDGET_STORY_NAMES,
                ...(ADDITIONAL_WIDGET_STORY_NAMES[title] ?? []),
            ]) {
                expect(
                    stories.some(
                        (entry) =>
                            entry.title === title && entry.name === storyName,
                    ),
                    `${title} ${storyName.toLowerCase()} story is indexed`,
                ).toBe(true);
            }
            expect(
                documentationEntries.some((entry) => entry.title === title),
                `${title} generated docs entry is indexed`,
            ).toBe(true);
        }
    });

    test("widget-kit stories and generated docs are indexed", () => {
        for (const title of WIDGET_KIT_STORY_TITLES) {
            expect(
                stories.some((entry) => entry.title === title),
                `${title} story is indexed`,
            ).toBe(true);
            expect(
                documentationEntries.some((entry) => entry.title === title),
                `${title} generated docs entry is indexed`,
            ).toBe(true);
        }
    });

    test("showcase component stories and generated docs are indexed", () => {
        for (const title of SHOWCASE_STORY_TITLES) {
            const requiredStoryNames = [
                "Default",
                "Mobile Viewport",
                ...(SHOWCASE_DIALOG_STORY_TITLES.includes(title)
                    ? ["Closed", "Open"]
                    : []),
            ];
            for (const storyName of requiredStoryNames) {
                expect(
                    stories.some(
                        (entry) =>
                            entry.title === title && entry.name === storyName,
                    ),
                    `${title} ${storyName.toLowerCase()} story is indexed`,
                ).toBe(true);
            }
            expect(
                documentationEntries.some((entry) => entry.title === title),
                `${title} generated docs entry is indexed`,
            ).toBe(true);
        }
    });

    test("design system globals apply theme, color scheme, and size", async ({
        page,
    }) => {
        const pageErrors: string[] = [];
        page.on("pageerror", (error) => pageErrors.push(error.message));
        const globals = encodeURIComponent(
            "designSystemTheme:ember-clay;designSystemColorScheme:dark;designSystemSize:lg",
        );
        await page.goto(
            `${STORYBOOK_PAGES_URL}iframe.html?id=${encodeURIComponent("components-button--primary")}&viewMode=story&globals=${globals}`,
            { waitUntil: "load" },
        );
        await expect(page.locator("ds-button").first()).toBeVisible({
            timeout: 30000,
        });
        const inherited = await page.evaluate(() => {
            const button = document.querySelector("ds-button");
            return {
                theme: document.documentElement.getAttribute("data-ds-theme"),
                colorScheme: document.documentElement.getAttribute(
                    "data-ds-color-scheme",
                ),
                density:
                    document.documentElement.getAttribute("data-ds-density"),
                sizeBase: button
                    ? getComputedStyle(button)
                          .getPropertyValue("--ds-size-base")
                          .trim()
                    : null,
                buttonDensity: button?.getAttribute("data-ds-density") ?? null,
            };
        });
        expect(inherited).toEqual({
            theme: "ember-clay",
            colorScheme: "dark",
            density: "lg",
            sizeBase: "32px",
            buttonDensity: null,
        });
        await page.goto(
            `${STORYBOOK_PAGES_URL}iframe.html?id=${encodeURIComponent("components-header--density-small")}&viewMode=story&globals=${globals}`,
            { waitUntil: "load" },
        );
        const header = page.locator("ds-header").first();
        await expect(header).toBeVisible({ timeout: 30000 });
        await expect(header).toHaveAttribute("data-ds-density", "sm");
        await expect(page.locator("html")).toHaveAttribute(
            "data-ds-density",
            "lg",
        );
        expect(pageErrors).toEqual([]);
    });

    test("grid demo resizable widget frame story renders", async ({ page }) => {
        const pageErrors: string[] = [];
        page.on("pageerror", (error) => pageErrors.push(error.message));
        await page.goto(
            `${STORYBOOK_PAGES_URL}iframe.html?id=${encodeURIComponent(GRID_DEMO_RESIZABLE_STORY_ID)}&viewMode=story`,
            { waitUntil: "load" },
        );
        await expect(page.getByTestId("wframe-root")).toBeVisible({
            timeout: 30000,
        });
        await expect(page.getByTestId("grid-demo-root")).toBeVisible();
        expect(pageErrors).toEqual([]);
    });

    test("chart demo dialog context story renders context label", async ({
        page,
    }) => {
        const pageErrors: string[] = [];
        page.on("pageerror", (error) => pageErrors.push(error.message));
        await page.goto(
            `${STORYBOOK_PAGES_URL}iframe.html?id=${encodeURIComponent(CHART_DEMO_DIALOG_CONTEXT_STORY_ID)}&viewMode=story`,
            { waitUntil: "load" },
        );
        await expect(page.getByTestId("wframe-root")).toBeVisible({
            timeout: 30000,
        });
        const context = page.getByTestId("chart-demo-dialog-context");
        await expect(context).toBeVisible();
        await expect(context).toHaveText("Order ORD-2026-1001 - ACME");
        expect(pageErrors).toEqual([]);
    });

    test("core doc viewer dialog context story renders the PDF frame", async ({
        page,
    }) => {
        const pageErrors: string[] = [];
        page.on("pageerror", (error) => pageErrors.push(error.message));
        await page.goto(
            `${STORYBOOK_PAGES_URL}iframe.html?id=${encodeURIComponent(CORE_DOC_VIEWER_PDF_STORY_ID)}&viewMode=story`,
            { waitUntil: "load" },
        );
        await expect(page.getByTestId("wframe-root")).toBeVisible({
            timeout: 30000,
        });
        await expect(page.getByTestId("core-doc-viewer-root")).toBeVisible();
        await expect(page.getByTestId("core-doc-viewer-kind")).toHaveText(
            "PDF",
        );
        await expect(page.getByTestId("core-doc-viewer-pdf")).toBeVisible();
        expect(pageErrors).toEqual([]);
    });

    test("every story renders without errors", async ({ browser }) => {
        test.setTimeout(600000);
        const context = await browser.newContext({
            viewport: { width: 1440, height: 900 },
        });
        const page = await context.newPage();
        const failures: string[] = [];
        try {
            for (const story of stories) {
                const errors: string[] = [];
                const onPageError = (error: Error) =>
                    errors.push(`pageerror: ${error.message}`);
                const onConsole = (message: ConsoleMessage) => {
                    if (message.type() === "error") {
                        errors.push(`console: ${message.text()}`);
                    }
                };
                page.on("pageerror", onPageError);
                page.on("console", onConsole);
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
                            const root =
                                document.querySelector("#storybook-root");
                            return root !== null && root.childElementCount > 0;
                        },
                        undefined,
                        { timeout: 15000 },
                    );
                } catch (error: unknown) {
                    errors.push(
                        error instanceof Error ? error.message : String(error),
                    );
                } finally {
                    page.off("pageerror", onPageError);
                    page.off("console", onConsole);
                }
                if (errors.length > 0) {
                    failures.push(`${story.id}: ${errors.join(" | ")}`);
                }
            }
        } finally {
            await context.close();
        }
        expect(failures, failures.join("\n")).toEqual([]);
    });
});
