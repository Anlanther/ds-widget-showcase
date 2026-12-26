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
    readonly gridClass: string;
    readonly itemTop: number;
    readonly itemHeight: number;
    readonly itemWidth: number;
    readonly itemBottom: number;
    readonly gridBottom: number;
}

interface WidgetPosition {
    readonly y: number;
    readonly rows: number;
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
            gridClass: gridster.className,
            itemTop: itemRect.top - gridRect.top,
            itemHeight: itemRect.height,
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

async function readFirstWidgetPosition(
    page: Page,
    workspaceId: string,
): Promise<WidgetPosition | undefined> {
    return page.evaluate(async (id) => {
        const response = await fetch("/api/me/workspace-widgets");
        const payload = (await response.json()) as Record<
            string,
            ReadonlyArray<{
                readonly layout?: {
                    readonly y?: number;
                    readonly rows?: number;
                };
            }>
        >;
        const layout = payload[id]?.[0]?.layout;
        if (typeof layout?.y !== "number" || typeof layout.rows !== "number") {
            return undefined;
        }
        return { y: layout.y, rows: layout.rows };
    }, workspaceId);
}

async function dragFirstWidgetDown(
    page: Page,
    targetFraction: number,
): Promise<void> {
    const gridster = page.locator(
        `${ACTIVE_GRID} [data-test="wsgrid-gridster"]`,
    );
    const handle = gridster
        .locator('[data-test="wsgrid-item"]')
        .first()
        .locator(".widget-drag-handle button");
    await handle.scrollIntoViewIfNeeded();
    const handleBox = await handle.boundingBox();
    const gridBox = await gridster.boundingBox();
    if (!handleBox || !gridBox) {
        throw new Error("Unable to measure the grid or drag handle.");
    }
    await page.mouse.move(
        handleBox.x + handleBox.width / 2,
        handleBox.y + handleBox.height / 2,
    );
    await page.mouse.down();
    await page.mouse.move(
        handleBox.x + handleBox.width / 2,
        gridBox.y + gridBox.height * targetFraction,
        { steps: 20 },
    );
    await page.mouse.up();
}

async function enableScrollLayout(page: Page): Promise<void> {
    const toggle = page.getByTestId("wsidebar-scroll-layout").locator("button");
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-pressed", "true");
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

    test("dragging a widget lower still works after expanding the viewport", async ({
        page,
        authorizePage,
    }) => {
        await openInteropabilityWorkspace(page, authorizePage);
        await page.setViewportSize({ width: 1440, height: 1600 });
        const before = await readLayoutMetrics(page);

        await dragFirstWidgetDown(page, 0.5);

        await expect
            .poll(async () => {
                const metrics = await readLayoutMetrics(page);
                return metrics.itemTop - before.itemTop;
            })
            .toBeGreaterThan(100);

        await expect
            .poll(async () => {
                const position = await readFirstWidgetPosition(
                    page,
                    "app:builtin:interopability-test:workspace",
                );
                return position?.y ?? -1;
            })
            .toBeGreaterThan(0);
    });

    test("scrolling layout uses fixed rows, scrolls, and persists", async ({
        page,
        authorizePage,
    }) => {
        await openInteropabilityWorkspace(page, authorizePage);
        const fitMetrics = await readLayoutMetrics(page);

        await enableScrollLayout(page);
        const workspaceId = "app:builtin:interopability-test:workspace";
        await expect
            .poll(
                async () =>
                    (await readFirstWidgetPosition(page, workspaceId))?.rows ??
                    0,
            )
            .toBeGreaterThan(0);
        const position = await readFirstWidgetPosition(page, workspaceId);
        expect(position).toBeDefined();

        await expect
            .poll(async () => {
                const metrics = await readLayoutMetrics(page);
                return {
                    scrollClass: metrics.gridClass.includes("scrollVertical"),
                    overflowY: metrics.gridOverflowY,
                    fixedHeight:
                        position === undefined
                            ? Number.NaN
                            : Math.abs(
                                  metrics.itemHeight -
                                      (position.rows * (72 + GRID_MARGIN) -
                                          GRID_MARGIN),
                              ),
                };
            })
            .toEqual({
                scrollClass: true,
                overflowY: "auto",
                fixedHeight: 0,
            });

        const beforeDrag = await readLayoutMetrics(page);
        expect(beforeDrag.itemTop).toBeCloseTo(fitMetrics.itemTop, 1);
        await dragFirstWidgetDown(page, 0.85);

        await expect
            .poll(async () => {
                const metrics = await readLayoutMetrics(page);
                return {
                    movedLower: metrics.itemTop > beforeDrag.itemTop + 100,
                    scrolls:
                        metrics.gridScrollHeight > metrics.gridClientHeight,
                };
            })
            .toEqual({ movedLower: true, scrolls: true });

        const scrollTop = await page.evaluate((gridSelector) => {
            const gridster = document.querySelector<HTMLElement>(
                `${gridSelector} [data-test="wsgrid-gridster"]`,
            );
            if (!gridster) {
                return 0;
            }
            gridster.scrollTop = gridster.scrollHeight;
            return gridster.scrollTop;
        }, ACTIVE_GRID);
        expect(scrollTop).toBeGreaterThan(0);

        await page.reload();
        await expect(page.getByTestId("wsgrid-gridster")).toBeVisible();
        await expect(
            page.getByTestId("wsidebar-scroll-layout").locator("button"),
        ).toHaveAttribute("aria-pressed", "true");
        await expect
            .poll(async () =>
                (await readLayoutMetrics(page)).gridClass.includes(
                    "scrollVertical",
                ),
            )
            .toBe(true);
    });

    test("stores the scrolling layout preference per workspace", async ({
        page,
        authorizePage,
        shellPage,
    }) => {
        await page.goto(APP_URLS.root);
        await authorizePage.signIn();
        await shellPage.expectAppsDirectory();
        await page.getByTestId("app-card-console-lab").click();
        await expect(page.getByTestId("wsidebar-nav-console")).toBeVisible();

        const toggle = page
            .getByTestId("wsidebar-scroll-layout")
            .locator("button");
        await expect(toggle).toHaveAttribute("aria-pressed", "false");
        await enableScrollLayout(page);

        await page.getByTestId("wsidebar-nav-activity").click();
        await expect(toggle).toHaveAttribute("aria-pressed", "false");
        await expect
            .poll(async () =>
                (await readLayoutMetrics(page)).gridClass.includes(
                    "scrollVertical",
                ),
            )
            .toBe(false);

        await page.getByTestId("wsidebar-nav-console").click();
        await expect(toggle).toHaveAttribute("aria-pressed", "true");

        await page.reload();
        await expect(page.getByTestId("wsidebar-nav-console")).toBeVisible();
        await expect(
            page.getByTestId("wsidebar-scroll-layout").locator("button"),
        ).toHaveAttribute("aria-pressed", "true");
    });
});
