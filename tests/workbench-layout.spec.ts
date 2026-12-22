import type { Page } from "@playwright/test";
import { expect, test } from "./fixtures/app-fixture";
import { APP_URLS } from "./models/url.model";
import { waitForWidgetRemotes } from "./utils/remotes";

const ACTIVE_GRID = '[data-test="wsgrid-root"]:not([hidden])';
const GRID_MARGIN = 16;

interface LayoutMetrics {
    readonly viewportWidth: number;
    readonly viewportHeight: number;
    readonly documentWidth: number;
    readonly documentHeight: number;
    readonly shellHeight: number;
    readonly gridWidth: number;
    readonly gridClientHeight: number;
    readonly gridScrollHeight: number;
    readonly gridOverflowY: string;
    readonly itemWidth: number;
    readonly itemBottom: number;
    readonly gridBottom: number;
}

async function readLayoutMetrics(page: Page): Promise<LayoutMetrics> {
    return page.evaluate((gridSelector) => {
        const shell = document.querySelector<HTMLElement>(
            '[data-test="shell-root"]',
        );
        const gridster = document.querySelector<HTMLElement>(
            `${gridSelector} [data-test="wsgrid-gridster"]`,
        );
        const item = document.querySelector<HTMLElement>(
            `${gridSelector} [data-test="wsgrid-item"]`,
        );
        if (!shell || !gridster || !item) {
            throw new Error("Workspace layout elements are not rendered.");
        }
        const shellRect = shell.getBoundingClientRect();
        const gridRect = gridster.getBoundingClientRect();
        const itemRect = item.getBoundingClientRect();
        return {
            viewportWidth: window.innerWidth,
            viewportHeight: window.innerHeight,
            documentWidth: document.documentElement.scrollWidth,
            documentHeight: document.documentElement.scrollHeight,
            shellHeight: shellRect.height,
            gridWidth: gridRect.width,
            gridClientHeight: gridster.clientHeight,
            gridScrollHeight: gridster.scrollHeight,
            gridOverflowY: getComputedStyle(gridster).overflowY,
            itemWidth: itemRect.width,
            itemBottom: itemRect.bottom,
            gridBottom: gridRect.bottom,
        };
    }, ACTIVE_GRID);
}

function layoutFitsViewport(metrics: LayoutMetrics) {
    return {
        horizontalDocumentFits: metrics.documentWidth <= metrics.viewportWidth,
        verticalDocumentFits: metrics.documentHeight <= metrics.viewportHeight,
        shellFitsViewport:
            Math.abs(metrics.shellHeight - metrics.viewportHeight) < 1,
        gridFitsContainer:
            metrics.gridScrollHeight <= metrics.gridClientHeight + 1,
        gridClipsOverflow: metrics.gridOverflowY === "hidden",
    };
}

const EXPECTED_FIT = {
    horizontalDocumentFits: true,
    verticalDocumentFits: true,
    shellFitsViewport: true,
    gridFitsContainer: true,
    gridClipsOverflow: true,
};

async function mockWidgetSave(page: Page): Promise<void> {
    await page.route("**/api/me/workspace-widgets", async (route) => {
        if (route.request().method() === "PUT") {
            await route.fulfill({
                status: 200,
                contentType: "application/json",
                body: "{}",
            });
            return;
        }
        await route.continue();
    });
}

async function openOrdersWorkspace(
    page: Page,
    authorizePage: { signIn(): Promise<void> },
): Promise<void> {
    await page.goto(APP_URLS.root);
    await authorizePage.signIn();
    await page.getByTestId("app-card-orders").click();
    await expect(
        page.getByTestId("core-grid-root").locator(".ag-row").first(),
    ).toBeVisible({
        timeout: 15000,
    });
}

async function resizeFirstWidgetToBottom(page: Page): Promise<void> {
    const gridster = page.locator(
        `${ACTIVE_GRID} [data-test="wsgrid-gridster"]`,
    );
    const item = gridster.locator('[data-test="wsgrid-item"]').first();
    const handle = item.locator(".handle-s");
    await handle.scrollIntoViewIfNeeded();

    const handleBox = await handle.boundingBox();
    const gridBox = await gridster.boundingBox();
    if (!handleBox || !gridBox) {
        throw new Error("Unable to measure the grid or resize handle.");
    }

    await page.mouse.move(
        handleBox.x + handleBox.width / 2,
        handleBox.y + handleBox.height / 2,
    );
    await page.mouse.down();
    await page.mouse.move(
        handleBox.x + handleBox.width / 2,
        gridBox.y + gridBox.height - 2,
        { steps: 12 },
    );
    await page.mouse.up();
}

async function openInteropabilityWorkspace(
    page: Page,
    authorizePage: { signIn(): Promise<void> },
): Promise<void> {
    await page.goto(APP_URLS.root);
    await authorizePage.signIn();
    await page.getByTestId("app-card-interopability-test").click();
    await expect(
        page
            .locator('[data-test="sendmsg-root"]:visible')
            .getByRole("heading", { name: "Send Message" })
            .first(),
    ).toBeVisible();
    await expect(page.getByTestId("widget-loading")).toHaveCount(0);
}

test.describe("workbench layout", () => {
    test.describe.configure({ timeout: 120000 });

    test.beforeAll(async () => {
        await waitForWidgetRemotes();
    });

    test("collapsed sidebar lets widgets fill the workspace width", async ({
        page,
        authorizePage,
    }) => {
        await openInteropabilityWorkspace(page, authorizePage);
        const before = await readLayoutMetrics(page);
        const itemCols =
            ((before.itemWidth + GRID_MARGIN) * 12) /
            (before.gridWidth + GRID_MARGIN);

        await page.getByTestId("wsidebar-toggle").locator("button").click();

        await expect
            .poll(async () => {
                const metrics = await readLayoutMetrics(page);
                const expectedItemWidth =
                    ((metrics.gridWidth + GRID_MARGIN) / 12) * itemCols -
                    GRID_MARGIN;
                return {
                    itemWidened: metrics.itemWidth > before.itemWidth + 50,
                    widthMatches:
                        Math.abs(metrics.itemWidth - expectedItemWidth) < 2,
                };
            })
            .toEqual({ itemWidened: true, widthMatches: true });

        const after = await readLayoutMetrics(page);
        expect(after.gridWidth).toBeGreaterThan(before.gridWidth + 50);
        const expectedItemWidth =
            ((after.gridWidth + GRID_MARGIN) / 12) * itemCols - GRID_MARGIN;
        expect(Math.abs(after.itemWidth - expectedItemWidth)).toBeLessThan(2);
    });

    test("keeps the workspace fixed to the viewport without scrollbars", async ({
        page,
        authorizePage,
    }) => {
        await openInteropabilityWorkspace(page, authorizePage);

        await expect
            .poll(async () => layoutFitsViewport(await readLayoutMetrics(page)))
            .toEqual(EXPECTED_FIT);
    });

    test("uses a fixed-viewport compact stack below the lg breakpoint", async ({
        page,
        authorizePage,
    }) => {
        await openInteropabilityWorkspace(page, authorizePage);
        await page.setViewportSize({ width: 800, height: 900 });
        await expect(page.getByTestId("workspace-compact-bar")).toBeVisible();

        await expect
            .poll(async () => {
                const metrics = await page.evaluate((gridSelector) => {
                    const shell = document.querySelector<HTMLElement>(".shell");
                    const grid =
                        document.querySelector<HTMLElement>(gridSelector);
                    const stack = document.querySelector<HTMLElement>(
                        `${gridSelector} [data-test="wsgrid-stack"]`,
                    );
                    const bar = document.querySelector<HTMLElement>(
                        ".workspace-page__compact-bar",
                    );
                    if (!shell || !grid || !stack || !bar) {
                        throw new Error(
                            "Compact workspace layout elements are not rendered.",
                        );
                    }
                    const shellRect = shell.getBoundingClientRect();
                    const stackRect = stack.getBoundingClientRect();
                    return {
                        viewportWidth: window.innerWidth,
                        viewportHeight: window.innerHeight,
                        documentWidth: document.documentElement.scrollWidth,
                        documentHeight: document.documentElement.scrollHeight,
                        shellHeight: shellRect.height,
                        stackClientHeight: stack.clientHeight,
                        stackBottom: stackRect.bottom,
                        stackOverflowY: getComputedStyle(stack).overflowY,
                        hasGridster: Boolean(grid.querySelector("gridster")),
                        hasDrawerTrigger: Boolean(
                            bar.querySelector(
                                '[aria-label="Open workspace navigation"]',
                            ),
                        ),
                    };
                }, ACTIVE_GRID);
                return {
                    horizontalDocumentFits:
                        metrics.documentWidth <= metrics.viewportWidth,
                    verticalDocumentFits:
                        metrics.documentHeight <= metrics.viewportHeight,
                    shellFitsViewport:
                        Math.abs(metrics.shellHeight - metrics.viewportHeight) <
                        1,
                    stackRendered:
                        !metrics.hasGridster &&
                        metrics.stackClientHeight > 0 &&
                        metrics.stackBottom <= metrics.viewportHeight + 1,
                    stackScrolls: metrics.stackOverflowY === "auto",
                    drawerTrigger: metrics.hasDrawerTrigger,
                };
            })
            .toEqual({
                horizontalDocumentFits: true,
                verticalDocumentFits: true,
                shellFitsViewport: true,
                stackRendered: true,
                stackScrolls: true,
                drawerTrigger: true,
            });

        await page.setViewportSize({ width: 1440, height: 900 });
        await expect(
            page.locator(`${ACTIVE_GRID} [data-test="wsgrid-gridster"]`),
        ).toBeVisible();

        await expect
            .poll(async () => layoutFitsViewport(await readLayoutMetrics(page)))
            .toEqual(EXPECTED_FIT);
    });

    test("resizing a widget to the available height does not create a scrollbar", async ({
        page,
        authorizePage,
    }) => {
        await mockWidgetSave(page);
        await openOrdersWorkspace(page, authorizePage);
        await resizeFirstWidgetToBottom(page);

        await expect
            .poll(async () => {
                const metrics = await readLayoutMetrics(page);
                return {
                    gridFitsContainer:
                        metrics.gridScrollHeight <=
                        metrics.gridClientHeight + 1,
                    itemReachesBottom:
                        Math.abs(metrics.itemBottom - metrics.gridBottom) < 2,
                };
            })
            .toEqual({
                gridFitsContainer: true,
                itemReachesBottom: true,
            });
    });

    test("resizes a widget to the full workspace height on a tall viewport", async ({
        page,
        authorizePage,
    }) => {
        await page.setViewportSize({ width: 1440, height: 1600 });
        await mockWidgetSave(page);
        await openOrdersWorkspace(page, authorizePage);
        await resizeFirstWidgetToBottom(page);

        await expect
            .poll(async () => {
                const metrics = await readLayoutMetrics(page);
                return {
                    gridFitsContainer:
                        metrics.gridScrollHeight <=
                        metrics.gridClientHeight + 1,
                    itemReachesBottom:
                        Math.abs(metrics.itemBottom - metrics.gridBottom) < 2,
                };
            })
            .toEqual({
                gridFitsContainer: true,
                itemReachesBottom: true,
            });
    });
});
