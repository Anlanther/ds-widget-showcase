import { expect, type Page } from "@playwright/test";
import {
    ACTIVE_GRID,
    GRID_MARGIN,
    type LayoutMetrics,
    type PersistedWidgetPlacement,
    type WidgetPosition,
} from "../models/layout.model";
import { APP_URLS } from "../models/url.model";
import type { AuthorizePage } from "./authorize-page";
import { WidgetMenu } from "./components/widget-menu";
import { ConsolePage } from "./console-page";

export interface CompactMetrics {
    readonly viewportWidth: number;
    readonly viewportHeight: number;
    readonly documentWidth: number;
    readonly documentHeight: number;
    readonly shellHeight: number;
    readonly stackClientHeight: number;
    readonly stackBottom: number;
    readonly stackOverflowY: string;
    readonly hasGridster: boolean;
    readonly hasDrawerTrigger: boolean;
}

export class WorkspacePage {
    readonly widgetMenu: WidgetMenu;

    constructor(readonly page: Page) {
        this.widgetMenu = new WidgetMenu(page);
    }

    get activeGrid() {
        return this.page.locator(ACTIVE_GRID);
    }

    get consolePage() {
        return new ConsolePage(this.page);
    }

    async openInteropabilityWorkspace(
        authorizePage: AuthorizePage,
        persona = "admin",
    ): Promise<void> {
        await this.page.goto(APP_URLS.root);
        if (persona === "admin") {
            await authorizePage.signIn();
        } else {
            await authorizePage.signInAs(persona);
        }
        await this.page.getByTestId("app-card-interopability-test").click();
        await expect(
            this.page.locator('[data-test="sendmsg-root"]:visible'),
        ).toBeVisible();
        await expect(this.page.getByTestId("wframe-loading")).toHaveCount(0);
    }

    async openOrdersWorkspace(authorizePage: AuthorizePage): Promise<void> {
        await this.page.goto(APP_URLS.root);
        await authorizePage.signIn();
        await this.page.getByTestId("app-card-orders").click();
        await expect(
            this.page.getByTestId("core-grid-root").locator(".ag-row").first(),
        ).toBeVisible({ timeout: 15000 });
    }

    async openResearchWorkspace(
        authorizePage: AuthorizePage,
        persona = "analyst",
    ): Promise<void> {
        await this.page.goto(APP_URLS.root);
        if (persona === "admin") {
            await authorizePage.signIn();
        } else {
            await authorizePage.signInAs(persona);
        }
        await expect(this.page.getByTestId("apps-heading")).toBeVisible();
        await this.page.getByTestId("app-card-research-workspace").click();
        await expect(
            this.page.getByTestId("shell-tab-research-workspace"),
        ).toBeVisible();
        await expect(
            this.page.locator('[data-test="secsearch-root"]:visible'),
        ).toBeVisible();
        await expect(this.page.getByTestId("wframe-loading")).toHaveCount(0);
    }

    async openConsoleLab(authorizePage: AuthorizePage): Promise<void> {
        await this.page.goto(APP_URLS.root);
        await authorizePage.signIn();
        await this.consolePage.openConsoleLab();
    }

    async selectChannel(label: string): Promise<void> {
        const combobox = this.page
            .locator('[data-test="shell-workspace-panel"]:not([hidden])')
            .getByTestId("channel-select")
            .getByRole("combobox");
        await expect(combobox).toBeVisible();
        await combobox.click();
        await this.page
            .getByRole("option", { name: new RegExp(`^${label}`) })
            .click();
    }

    async addWidget(widgetType: string): Promise<void> {
        await this.widgetMenu.add(widgetType);
    }

    async mockWidgetSave(): Promise<void> {
        await this.page.route("**/api/me/workspace-widgets", async (route) => {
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

    async enableScrollLayout(): Promise<void> {
        const toggle = this.page
            .getByTestId("wsidebar-scroll-layout")
            .locator("button");
        await toggle.click();
        await expect(toggle).toHaveAttribute("aria-checked", "true");
    }

    async readLayoutMetrics(): Promise<LayoutMetrics> {
        return this.page.evaluate((gridSelector) => {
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

    async readCompactMetrics(): Promise<CompactMetrics> {
        return this.page.evaluate((gridSelector) => {
            const shell = document.querySelector<HTMLElement>(".shell");
            const grid = document.querySelector<HTMLElement>(gridSelector);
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
    }

    async readWorkspaceWidgets(
        workspaceId: string,
    ): Promise<readonly PersistedWidgetPlacement[]> {
        return this.page.evaluate(async (id) => {
            const response = await fetch("/api/me/workspace-widgets");
            const payload = (await response.json()) as Record<
                string,
                ReadonlyArray<{
                    readonly type?: unknown;
                    readonly metadata?: { readonly uuid?: unknown };
                    readonly layout?: {
                        readonly x?: unknown;
                        readonly y?: unknown;
                        readonly cols?: unknown;
                        readonly rows?: unknown;
                    };
                }>
            >;
            const widgets = payload[id];
            if (!Array.isArray(widgets)) {
                return [];
            }
            return widgets.flatMap((widget) => {
                const layout = widget.layout;
                if (
                    typeof widget.type !== "string" ||
                    typeof widget.metadata?.uuid !== "string" ||
                    typeof layout?.x !== "number" ||
                    typeof layout.y !== "number" ||
                    typeof layout.cols !== "number" ||
                    typeof layout.rows !== "number"
                ) {
                    return [];
                }
                return [
                    {
                        type: widget.type,
                        uuid: widget.metadata.uuid,
                        layout: {
                            x: layout.x,
                            y: layout.y,
                            cols: layout.cols,
                            rows: layout.rows,
                        },
                    },
                ];
            });
        }, workspaceId);
    }

    async readFirstWidgetPosition(
        workspaceId: string,
    ): Promise<WidgetPosition | undefined> {
        return (await this.readWorkspaceWidgets(workspaceId))[0]?.layout;
    }

    async readGridCellPoint(
        column: number,
        row: number,
        workspaceId: string,
    ): Promise<{ readonly x: number; readonly y: number }> {
        const first = await this.readFirstWidgetPosition(workspaceId);
        if (!first) {
            throw new Error("Unable to measure the first widget layout.");
        }
        return this.page.evaluate(
            ({
                gridSelector,
                firstLayout,
                targetColumn,
                targetRow,
                margin,
            }) => {
                const gridster = document.querySelector<HTMLElement>(
                    `${gridSelector} [data-test="wsgrid-gridster"]`,
                );
                const item = gridster?.querySelector<HTMLElement>(
                    '[data-test="wsgrid-item"]',
                );
                if (!gridster || !item) {
                    throw new Error("Unable to measure the grid cell.");
                }
                const gridRect = gridster.getBoundingClientRect();
                const itemRect = item.getBoundingClientRect();
                const colWidth = (itemRect.width + margin) / firstLayout.cols;
                const rowHeight = (itemRect.height + margin) / firstLayout.rows;
                return {
                    x: gridRect.left + targetColumn * colWidth + margin / 4,
                    y:
                        gridRect.top +
                        targetRow * rowHeight -
                        gridster.scrollTop +
                        margin / 4,
                };
            },
            {
                gridSelector: ACTIVE_GRID,
                firstLayout: first,
                targetColumn: column,
                targetRow: row,
                margin: GRID_MARGIN,
            },
        );
    }

    async dragFirstWidgetDown(targetFraction: number): Promise<void> {
        const gridster = this.page.locator(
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
        await this.page.mouse.move(
            handleBox.x + handleBox.width / 2,
            handleBox.y + handleBox.height / 2,
        );
        await this.page.mouse.down();
        await this.page.mouse.move(
            handleBox.x + handleBox.width / 2,
            gridBox.y + gridBox.height * targetFraction,
            { steps: 20 },
        );
        await this.page.mouse.up();
    }

    /**
     * Waits until Gridster has applied its layout for the current container size.
     * Viewport changes schedule a resize through a ResizeObserver animation frame,
     * so measuring or dragging a handle too early races with the relayout.
     */
    async waitForGridLayoutToSettle(): Promise<void> {
        await this.page.evaluate(async (gridSelector) => {
            const sample = (): string | null => {
                const gridster = document.querySelector<HTMLElement>(
                    `${gridSelector} [data-test="wsgrid-gridster"]`,
                );
                const item = document.querySelector<HTMLElement>(
                    `${gridSelector} [data-test="wsgrid-item"]`,
                );
                if (!gridster || !item) {
                    return null;
                }
                const gridRect = gridster.getBoundingClientRect();
                const itemRect = item.getBoundingClientRect();
                return [
                    gridRect.top,
                    gridRect.left,
                    gridRect.width,
                    gridRect.height,
                    itemRect.top,
                    itemRect.left,
                    itemRect.width,
                    itemRect.height,
                ].join(",");
            };
            const waitForNextSample = (): Promise<void> =>
                new Promise((resolve) => {
                    requestAnimationFrame(() => {
                        setTimeout(resolve, 80);
                    });
                });
            let previous = sample();
            let stableSamples = 0;
            for (let index = 0; index < 50; index += 1) {
                await waitForNextSample();
                const current = sample();
                if (current !== null && current === previous) {
                    stableSamples += 1;
                    if (stableSamples >= 3) {
                        return;
                    }
                } else {
                    stableSamples = 0;
                }
                previous = current;
            }
        }, ACTIVE_GRID);
    }

    async resizeFirstWidgetToBottom(): Promise<void> {
        await this.waitForGridLayoutToSettle();
        const gridster = this.page.locator(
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
        await this.page.mouse.move(
            handleBox.x + handleBox.width / 2,
            handleBox.y + handleBox.height / 2,
        );
        await this.page.mouse.down();
        await this.page.mouse.move(
            handleBox.x + handleBox.width / 2,
            gridBox.y + gridBox.height - 2,
            { steps: 12 },
        );
        await this.page.mouse.up();
        await this.waitForGridLayoutToSettle();
    }

    async expectNoHorizontalOverflow(): Promise<void> {
        const overflow = await this.page.evaluate(
            () => document.documentElement.scrollWidth - window.innerWidth,
        );
        expect(overflow).toBeLessThanOrEqual(1);
    }
}
