import type { Request } from "@playwright/test";
import { expect, test } from "../fixtures/app-fixture";
import {
    ACTIVE_GRID,
    EXPECTED_FIT,
    GRID_FIXED_ROW_HEIGHT,
    GRID_MARGIN,
    layoutFitsViewport,
} from "../models/layout.model";
import { APP_URLS } from "../models/url.model";
import { readWorkspaceWidgets } from "../utils/backend";
import { CORE_WIDGET_CONTAINERS, waitForWidgetRemotes } from "../utils/remotes";

test.describe("workbench layout", () => {
    test.describe.configure({ timeout: 120000 });

    test.beforeAll(async () => {
        await waitForWidgetRemotes(CORE_WIDGET_CONTAINERS);
    });

    test("collapsed sidebar lets widgets fill the workspace width", async ({
        workspacePage,
        authorizePage,
    }) => {
        await workspacePage.openInteropabilityWorkspace(authorizePage);
        const before = await workspacePage.readLayoutMetrics();
        const itemCols =
            ((before.itemWidth + GRID_MARGIN) * 12) /
            (before.gridWidth + GRID_MARGIN);

        await workspacePage.page
            .getByTestId("wsidebar-toggle")
            .locator("button")
            .click();

        await expect
            .poll(async () => {
                const metrics = await workspacePage.readLayoutMetrics();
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

        const after = await workspacePage.readLayoutMetrics();
        expect(after.gridWidth).toBeGreaterThan(before.gridWidth + 50);
        const expectedItemWidth =
            ((after.gridWidth + GRID_MARGIN) / 12) * itemCols - GRID_MARGIN;
        expect(Math.abs(after.itemWidth - expectedItemWidth)).toBeLessThan(2);
    });

    test("keeps the workspace fixed to the viewport without scrollbars", async ({
        workspacePage,
        authorizePage,
    }) => {
        await workspacePage.openInteropabilityWorkspace(authorizePage);

        await expect
            .poll(async () =>
                layoutFitsViewport(await workspacePage.readLayoutMetrics()),
            )
            .toEqual(EXPECTED_FIT);
    });

    test("uses a fixed-viewport compact stack below the lg breakpoint", async ({
        workspacePage,
        authorizePage,
    }) => {
        await workspacePage.openInteropabilityWorkspace(authorizePage);
        await workspacePage.page.setViewportSize({ width: 800, height: 900 });
        await expect(
            workspacePage.page.getByTestId("workspace-compact-bar"),
        ).toBeVisible();
        await expect(
            workspacePage.page
                .getByTestId("wsgrid-stack-item")
                .getByTestId("wframe-maximize"),
        ).toHaveCount(0);

        await expect
            .poll(async () => {
                const metrics = await workspacePage.readCompactMetrics();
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

        await workspacePage.page.setViewportSize({ width: 1440, height: 900 });
        await expect(
            workspacePage.page.locator(
                `${ACTIVE_GRID} [data-test="wsgrid-gridster"]`,
            ),
        ).toBeVisible();

        await expect
            .poll(async () =>
                layoutFitsViewport(await workspacePage.readLayoutMetrics()),
            )
            .toEqual(EXPECTED_FIT);
    });

    test("collapses widgets to one row, remembers the collapsed type, and uses collapsed stack height", async ({
        workspacePage,
        authorizePage,
    }) => {
        await workspacePage.openInteropabilityWorkspace(authorizePage);
        const item = workspacePage.page
            .locator(`${ACTIVE_GRID} [data-test="wsgrid-item"]:visible`)
            .first();
        const before = await workspacePage.readLayoutMetrics();
        const toggle = item
            .getByTestId("wframe-collapse-toggle")
            .locator("button");

        await expect(item.getByTestId("wframe-maximize")).toHaveCount(1);
        await expect(toggle).toHaveAttribute("aria-expanded", "true");
        await toggle.click();
        await expect(toggle).toHaveAttribute("aria-expanded", "false");
        await expect(item.getByTestId("wframe-maximize")).toHaveCount(0);
        await expect(item.getByTestId("wframe-shell")).toHaveAttribute(
            "data-collapsed",
            "true",
        );
        await expect(item.getByTestId("wframe-content")).toBeHidden();
        await expect
            .poll(
                async () =>
                    (await workspacePage.readLayoutMetrics()).itemHeight,
            )
            .toBeLessThan(before.itemHeight - 100);

        await toggle.click();
        await expect(item.getByTestId("wframe-shell")).not.toHaveAttribute(
            "data-collapsed",
            "true",
        );
        await expect(item.getByTestId("wframe-maximize")).toHaveCount(1);
        await expect
            .poll(
                async () =>
                    (await workspacePage.readLayoutMetrics()).itemHeight,
            )
            .toBeGreaterThan(before.itemHeight - 100);

        await toggle.click();
        await expect(item.getByTestId("wframe-shell")).toHaveAttribute(
            "data-collapsed",
            "true",
        );
        await expect
            .poll(() =>
                workspacePage.page.evaluate(async () => {
                    const response = await fetch("/api/me/widget-collapse");
                    const payload = (await response.json()) as Record<
                        string,
                        boolean
                    >;
                    return Object.values(payload).some(Boolean);
                }),
            )
            .toBe(true);
        await workspacePage.page.reload();
        await expect(
            workspacePage.page.getByTestId("wsgrid-gridster"),
        ).toBeVisible();
        await expect(
            workspacePage.page
                .locator(`${ACTIVE_GRID} [data-test="wsgrid-item"]:visible`)
                .first()
                .getByTestId("wframe-shell"),
        ).toHaveAttribute("data-collapsed", "true");

        await workspacePage.page.setViewportSize({ width: 800, height: 900 });
        const collapsedStackItem = workspacePage.page
            .locator(
                `${ACTIVE_GRID} [data-test="wsgrid-stack-item"][data-collapsed="true"]`,
            )
            .first();
        await expect(collapsedStackItem).toBeVisible();
        const frameHeight = await collapsedStackItem
            .locator(".workspace-grid-stack__frame")
            .evaluate((element) => element.getBoundingClientRect().height);
        expect(frameHeight).toBeLessThanOrEqual(73);
    });

    test("resizing a widget to the workspace bottom keeps the grid scrollbar-free at desktop and tall viewports", async ({
        workspacePage,
        authorizePage,
    }) => {
        await workspacePage.mockWidgetSave();
        await workspacePage.openOrdersWorkspace(authorizePage);
        for (const viewportHeight of [900, 1600]) {
            await workspacePage.page.setViewportSize({
                width: 1440,
                height: viewportHeight,
            });
            await workspacePage.resizeFirstWidgetToBottom();
            await expect
                .poll(async () => {
                    const metrics = await workspacePage.readLayoutMetrics();
                    return {
                        gridFitsContainer:
                            metrics.gridScrollHeight <=
                            metrics.gridClientHeight + 1,
                        itemReachesBottom:
                            Math.abs(metrics.itemBottom - metrics.gridBottom) <
                            2,
                    };
                })
                .toEqual({
                    gridFitsContainer: true,
                    itemReachesBottom: true,
                });
        }
    });

    test("fit layout stretches widgets to fill the workspace when the viewport grows", async ({
        workspacePage,
        authorizePage,
    }) => {
        let layoutSaves = 0;
        await workspacePage.page.route(
            "**/api/me/workspace-widgets",
            async (route) => {
                if (route.request().method() === "PUT") {
                    layoutSaves += 1;
                    await route.fulfill({
                        status: 200,
                        contentType: "application/json",
                        body: "{}",
                    });
                    return;
                }
                await route.continue();
            },
        );
        await workspacePage.page.goto(APP_URLS.root);
        await authorizePage.signIn();
        await workspacePage.page
            .getByTestId("apps-grid")
            .getByTestId("app-card-core-dashboard")
            .click();
        await expect(
            workspacePage.page.getByTestId("wsgrid-item").first(),
        ).toBeVisible();
        await expect(
            workspacePage.page.getByTestId("wframe-loading"),
        ).toHaveCount(0);
        await workspacePage.page.setViewportSize({ width: 1440, height: 900 });
        await workspacePage.resizeFirstWidgetToBottom();

        await expect
            .poll(async () => {
                const metrics = await workspacePage.readLayoutMetrics();
                return {
                    gridFitsContainer:
                        metrics.gridScrollHeight <=
                        metrics.gridClientHeight + 1,
                    itemReachesBottom:
                        Math.abs(metrics.itemBottom - metrics.gridBottom) < 2,
                };
            })
            .toEqual({ gridFitsContainer: true, itemReachesBottom: true });
        const before = await workspacePage.readLayoutMetrics();
        await workspacePage.page.waitForTimeout(350);
        const layoutSavesBeforeViewportChange = layoutSaves;

        await workspacePage.page.setViewportSize({ width: 1440, height: 1600 });
        await workspacePage.waitForGridLayoutToSettle();
        await workspacePage.page.waitForTimeout(350);

        await expect
            .poll(async () => {
                const metrics = await workspacePage.readLayoutMetrics();
                return {
                    gridFitsContainer:
                        metrics.gridScrollHeight <=
                        metrics.gridClientHeight + 1,
                    itemReachesBottom:
                        Math.abs(metrics.itemBottom - metrics.gridBottom) < 2,
                    itemStretched: metrics.itemHeight > before.itemHeight + 200,
                };
            })
            .toEqual({
                gridFitsContainer: true,
                itemReachesBottom: true,
                itemStretched: true,
            });
        expect(layoutSaves).toBe(layoutSavesBeforeViewportChange);
    });

    test("dragging a widget lower still works after expanding the viewport", async ({
        workspacePage,
        authorizePage,
    }) => {
        await workspacePage.openInteropabilityWorkspace(authorizePage);
        await workspacePage.page.setViewportSize({ width: 1440, height: 1600 });
        const before = await workspacePage.readLayoutMetrics();

        await workspacePage.dragFirstWidgetDown(0.5);

        await expect
            .poll(async () => {
                const metrics = await workspacePage.readLayoutMetrics();
                return metrics.itemTop - before.itemTop;
            })
            .toBeGreaterThan(100);

        await expect
            .poll(async () => {
                const position = await workspacePage.readFirstWidgetPosition(
                    "app:builtin:interopability-test:workspace",
                );
                return position?.y ?? -1;
            })
            .toBeGreaterThan(0);
    });

    test("maximizes a Gridster widget in place and restores without changing layout or remounting", async ({
        page,
        workspacePage,
        authorizePage,
    }) => {
        await workspacePage.openInteropabilityWorkspace(authorizePage);
        await workspacePage.waitForGridLayoutToSettle();
        const workspaceId = "app:builtin:interopability-test:workspace";
        const gridster = page.locator(
            `${ACTIVE_GRID} [data-test="wsgrid-gridster"]`,
        );
        const items = gridster.locator('[data-test="wsgrid-item"]');
        const sendItem = items.filter({
            has: page.getByTestId("sendmsg-root"),
        });
        await expect(sendItem).toHaveCount(1);
        await expect(items).toHaveCount(3);
        const input = sendItem.getByTestId("sendmsg-text").locator("input");
        await input.fill("Keep this input across maximize");
        const frame = sendItem.getByTestId("wframe-shell");
        const beforeLayout = await readWorkspaceWidgets(page, workspaceId);
        const beforeBox = await frame.boundingBox();
        if (!beforeBox) {
            throw new Error("Unable to measure the widget before maximize.");
        }

        let layoutSaves = 0;
        const countSave = (request: Request): void => {
            if (
                request.method() === "PUT" &&
                request.url().includes("/api/me/workspace-widgets")
            ) {
                layoutSaves += 1;
            }
        };
        page.on("request", countSave);

        const maximize = sendItem
            .getByTestId("wframe-maximize")
            .locator("button");
        await expect(maximize).toHaveAttribute(
            "aria-label",
            "Maximize Send Message",
        );
        await maximize.click();

        await expect(sendItem).toHaveAttribute("data-maximized", "true");
        await expect(
            sendItem.getByTestId("wframe-maximize").locator("button"),
        ).toHaveAttribute("aria-label", "Restore Send Message");
        await expect(
            sendItem.getByTestId("wframe-collapse-toggle"),
        ).toHaveCount(0);
        await expect(sendItem.locator(".widget-drag-handle")).toHaveCount(0);
        await expect(sendItem.locator(".widget-frame__size")).toHaveCount(0);
        await expect(sendItem.getByTestId("wframe-edit")).toBeVisible();
        await expect(sendItem.getByTestId("wframe-remove")).toBeVisible();

        const otherItem = items.filter({
            hasNot: page.getByTestId("sendmsg-root"),
        });
        await expect(otherItem.first()).toHaveAttribute("inert", "");
        await expect(otherItem.first()).toHaveAttribute("aria-hidden", "true");

        await expect
            .poll(async () => {
                const gridBox = await gridster.boundingBox();
                const itemBox = await frame.boundingBox();
                if (!gridBox || !itemBox) {
                    return null;
                }
                return {
                    top: Math.abs(itemBox.y - gridBox.y) < 2,
                    left: Math.abs(itemBox.x - gridBox.x) < 2,
                    width: Math.abs(itemBox.width - gridBox.width) < 2,
                    height: Math.abs(itemBox.height - gridBox.height) < 2,
                };
            })
            .toEqual({ top: true, left: true, width: true, height: true });

        await expect(input).toHaveValue("Keep this input across maximize");
        expect(await readWorkspaceWidgets(page, workspaceId)).toEqual(
            beforeLayout,
        );
        expect(layoutSaves).toBe(0);

        await sendItem.getByTestId("wframe-maximize").locator("button").click();
        await expect(sendItem).not.toHaveAttribute("data-maximized", "true");
        await expect(otherItem.first()).not.toHaveAttribute("inert", "");
        await workspacePage.waitForGridLayoutToSettle();
        const afterBox = await frame.boundingBox();
        expect(afterBox).not.toBeNull();
        expect(Math.abs((afterBox?.x ?? 0) - beforeBox.x)).toBeLessThan(2);
        expect(Math.abs((afterBox?.y ?? 0) - beforeBox.y)).toBeLessThan(2);
        expect(Math.abs((afterBox?.width ?? 0) - beforeBox.width)).toBeLessThan(
            2,
        );
        expect(
            Math.abs((afterBox?.height ?? 0) - beforeBox.height),
        ).toBeLessThan(2);
        await expect(input).toHaveValue("Keep this input across maximize");
        expect(await readWorkspaceWidgets(page, workspaceId)).toEqual(
            beforeLayout,
        );
        expect(layoutSaves).toBe(0);
        page.off("request", countSave);
    });

    test("keeps maximize inside the visible canvas in scrolling layout", async ({
        page,
        workspacePage,
        authorizePage,
    }) => {
        await workspacePage.openInteropabilityWorkspace(authorizePage);
        const workspaceId = "app:builtin:interopability-test:workspace";
        await expect
            .poll(
                async () =>
                    (await readWorkspaceWidgets(page, workspaceId)).length,
            )
            .toBeGreaterThan(0);
        await workspacePage.enableScrollLayout();
        const beforeDragLayout = await readWorkspaceWidgets(page, workspaceId);
        await workspacePage.dragFirstWidgetDown(0.85);
        await expect
            .poll(async () => {
                const metrics = await workspacePage.readLayoutMetrics();
                return metrics.gridScrollHeight > metrics.gridClientHeight;
            })
            .toBe(true);
        await expect
            .poll(async () => {
                const widgets = await readWorkspaceWidgets(page, workspaceId);
                return (
                    JSON.stringify(widgets) !== JSON.stringify(beforeDragLayout)
                );
            })
            .toBe(true);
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
        const beforeLayout = await readWorkspaceWidgets(page, workspaceId);
        const gridster = page.locator(
            `${ACTIVE_GRID} [data-test="wsgrid-gridster"]`,
        );
        const item = gridster.locator('[data-test="wsgrid-item"]').first();
        const frame = item.getByTestId("wframe-shell");
        await item.getByTestId("wframe-maximize").locator("button").click();
        await expect(item).toHaveAttribute("data-maximized", "true");
        await expect
            .poll(async () => {
                const metrics = await workspacePage.readLayoutMetrics();
                const gridBox = await gridster.boundingBox();
                const itemBox = await frame.boundingBox();
                if (!gridBox || !itemBox) {
                    return null;
                }
                return {
                    bounded:
                        Math.abs(itemBox.y - gridBox.y) < 2 &&
                        Math.abs(itemBox.height - gridBox.height) < 2,
                    overflow: metrics.gridOverflowY,
                };
            })
            .toEqual({ bounded: true, overflow: "hidden" });
        expect(await readWorkspaceWidgets(page, workspaceId)).toEqual(
            beforeLayout,
        );
        await item.getByTestId("wframe-maximize").locator("button").click();
        await expect(item).not.toHaveAttribute("data-maximized", "true");
        await expect
            .poll(
                async () =>
                    (await workspacePage.readLayoutMetrics()).gridOverflowY,
            )
            .toBe("auto");
        expect(await readWorkspaceWidgets(page, workspaceId)).toEqual(
            beforeLayout,
        );
    });

    test("keeps maximize available to non-managing workspace members", async ({
        page,
        workspacePage,
        authorizePage,
    }) => {
        await workspacePage.openInteropabilityWorkspace(
            authorizePage,
            "analyst",
        );
        const item = page
            .locator(`${ACTIVE_GRID} [data-test="wsgrid-item"]`)
            .filter({ has: page.getByTestId("sendmsg-root") });
        await expect(item.getByTestId("wframe-edit")).toHaveCount(0);
        await expect(item.getByTestId("wframe-maximize")).toBeVisible();
        await item.getByTestId("wframe-maximize").locator("button").click();
        await expect(item).toHaveAttribute("data-maximized", "true");
        await expect(
            item.getByTestId("wframe-maximize").locator("button"),
        ).toHaveAttribute("aria-label", "Restore Send Message");
    });

    test("scrolling layout uses fixed rows, scrolls, and persists", async ({
        workspacePage,
        authorizePage,
    }) => {
        await workspacePage.openInteropabilityWorkspace(authorizePage);
        const fitMetrics = await workspacePage.readLayoutMetrics();

        await workspacePage.enableScrollLayout();
        const workspaceId = "app:builtin:interopability-test:workspace";
        await expect
            .poll(
                async () =>
                    (await workspacePage.readFirstWidgetPosition(workspaceId))
                        ?.rows ?? 0,
            )
            .toBeGreaterThan(0);
        const position =
            await workspacePage.readFirstWidgetPosition(workspaceId);
        expect(position).toBeDefined();

        await expect
            .poll(async () => {
                const metrics = await workspacePage.readLayoutMetrics();
                return {
                    scrollClass: metrics.gridClass.includes("scrollVertical"),
                    overflowY: metrics.gridOverflowY,
                    fixedHeight:
                        position === undefined
                            ? Number.NaN
                            : Math.abs(
                                  metrics.itemHeight -
                                      (position.rows *
                                          (GRID_FIXED_ROW_HEIGHT +
                                              GRID_MARGIN) -
                                          GRID_MARGIN),
                              ),
                };
            })
            .toEqual({
                scrollClass: true,
                overflowY: "auto",
                fixedHeight: 0,
            });

        const beforeDrag = await workspacePage.readLayoutMetrics();
        expect(beforeDrag.itemTop).toBeCloseTo(fitMetrics.itemTop, 1);
        await workspacePage.dragFirstWidgetDown(0.85);

        await expect
            .poll(async () => {
                const metrics = await workspacePage.readLayoutMetrics();
                return {
                    movedLower: metrics.itemTop > beforeDrag.itemTop + 100,
                    scrolls:
                        metrics.gridScrollHeight > metrics.gridClientHeight,
                };
            })
            .toEqual({ movedLower: true, scrolls: true });

        const scrollTop = await workspacePage.page.evaluate((gridSelector) => {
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

        await workspacePage.page.reload();
        await expect(
            workspacePage.page.getByTestId("wsgrid-gridster"),
        ).toBeVisible();
        await expect(
            workspacePage.page
                .getByTestId("wsidebar-scroll-layout")
                .locator("button"),
        ).toHaveAttribute("aria-checked", "true");
        await expect
            .poll(async () =>
                (await workspacePage.readLayoutMetrics()).gridClass.includes(
                    "scrollVertical",
                ),
            )
            .toBe(true);
    });

    test("stores the scrolling layout preference per workspace", async ({
        workspacePage,
        authorizePage,
        shellPage,
    }) => {
        await workspacePage.page.goto(APP_URLS.root);
        await authorizePage.signIn();
        await shellPage.expectAppsDirectory();
        await workspacePage.page.getByTestId("app-card-console-lab").click();
        await expect(
            workspacePage.page.getByTestId("wsidebar-nav-console"),
        ).toBeVisible();

        const toggle = workspacePage.page
            .getByTestId("wsidebar-scroll-layout")
            .locator("button");
        await expect(toggle).toHaveAttribute("aria-checked", "false");
        await workspacePage.enableScrollLayout();

        await workspacePage.page.getByTestId("wsidebar-nav-activity").click();
        await expect(toggle).toHaveAttribute("aria-checked", "false");
        await expect
            .poll(async () =>
                (await workspacePage.readLayoutMetrics()).gridClass.includes(
                    "scrollVertical",
                ),
            )
            .toBe(false);

        await workspacePage.page.getByTestId("wsidebar-nav-console").click();
        await expect(toggle).toHaveAttribute("aria-checked", "true");

        await workspacePage.page.reload();
        await expect(
            workspacePage.page.getByTestId("wsidebar-nav-console"),
        ).toBeVisible();
        await expect(
            workspacePage.page
                .getByTestId("wsidebar-scroll-layout")
                .locator("button"),
        ).toHaveAttribute("aria-checked", "true");
    });
});
