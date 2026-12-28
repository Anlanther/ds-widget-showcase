import { expect, test } from "../fixtures/app-fixture";
import {
    ACTIVE_GRID,
    type PersistedWidgetPlacement,
    type WidgetPosition,
} from "../models/layout.model";
import type { WorkspacePage } from "../pages/workspace-page";
import { CORE_WIDGET_CONTAINERS, waitForWidgetRemotes } from "../utils/remotes";

const WORKSPACE_ID = "app:builtin:interopability-test:workspace";

async function readSettledWorkspaceWidgets(
    workspacePage: WorkspacePage,
): Promise<readonly PersistedWidgetPlacement[]> {
    await expect
        .poll(
            async () =>
                (await workspacePage.readWorkspaceWidgets(WORKSPACE_ID)).length,
        )
        .toBeGreaterThan(0);
    return workspacePage.readWorkspaceWidgets(WORKSPACE_ID);
}

function layoutsOverlap(
    first: WidgetPosition,
    second: WidgetPosition,
): boolean {
    return (
        first.x < second.x + second.cols &&
        first.x + first.cols > second.x &&
        first.y < second.y + second.rows &&
        first.y + first.rows > second.y
    );
}

test.describe("widget drag placement", () => {
    test.describe.configure({ timeout: 120000 });

    test.beforeAll(async () => {
        await waitForWidgetRemotes(CORE_WIDGET_CONTAINERS);
    });

    test("drags a widget to an empty cell and persists the placement", async ({
        page,
        workspacePage,
        authorizePage,
    }) => {
        await workspacePage.openInteropabilityWorkspace(authorizePage);
        const before = await readSettledWorkspaceWidgets(workspacePage);

        await workspacePage.widgetMenu.open();
        await workspacePage.widgetMenu.search("Core Chart");
        const target = await workspacePage.readGridCellPoint(
            8,
            4,
            WORKSPACE_ID,
        );

        await workspacePage.widgetMenu.dragToPoint("core-chart", target, {
            onMove: async () => {
                await expect(
                    page.getByTestId("wmenu-drag-ghost"),
                ).toBeVisible();
                await expect(
                    page.getByTestId("wsgrid-drop-preview"),
                ).toBeVisible();
            },
        });

        await expect
            .poll(async () => {
                const widgets =
                    await workspacePage.readWorkspaceWidgets(WORKSPACE_ID);
                const added = widgets.find(
                    (widget) => widget.type === "core-chart",
                );
                return added
                    ? { x: added.layout.x, y: added.layout.y }
                    : undefined;
            })
            .toEqual({ x: 8, y: 4 });
        await expect
            .poll(
                async () =>
                    (await workspacePage.readWorkspaceWidgets(WORKSPACE_ID))
                        .length,
            )
            .toBe(before.length + 1);

        await page.reload();
        await expect(
            page.locator(`${ACTIVE_GRID} [data-test="wsgrid-gridster"]`),
        ).toBeVisible();
        expect(
            (await workspacePage.readWorkspaceWidgets(WORKSPACE_ID)).some(
                (widget) =>
                    widget.type === "core-chart" &&
                    widget.layout.x === 8 &&
                    widget.layout.y === 4,
            ),
        ).toBe(true);
    });

    test("resolves drops over occupied space to a free cell", async ({
        page,
        workspacePage,
        authorizePage,
    }) => {
        await workspacePage.openInteropabilityWorkspace(authorizePage);
        const before = await readSettledWorkspaceWidgets(workspacePage);
        const occupied = before.find((widget) => widget.layout.x >= 4)?.layout;
        expect(occupied).toBeDefined();

        await workspacePage.widgetMenu.open();
        await workspacePage.widgetMenu.search("Core Filter");
        const target = await workspacePage.readGridCellPoint(
            occupied?.x === 4 ? 5 : 1,
            1,
            WORKSPACE_ID,
        );

        await workspacePage.widgetMenu.dragToPoint("core-filter", target, {
            onMove: async () => {
                await expect(
                    page.getByTestId("wsgrid-drop-preview"),
                ).toBeVisible();
            },
        });

        await expect
            .poll(async () => {
                const widgets =
                    await workspacePage.readWorkspaceWidgets(WORKSPACE_ID);
                return widgets.some((widget) => widget.type === "core-filter");
            })
            .toBe(true);
        const widgets = await workspacePage.readWorkspaceWidgets(WORKSPACE_ID);
        const added = widgets.find((widget) => widget.type === "core-filter");
        expect(added).toBeDefined();
        if (!added) {
            return;
        }
        expect(added.layout.x).not.toBe(occupied?.x);
        expect(
            widgets
                .filter((widget) => widget.uuid !== added.uuid)
                .some((widget) => layoutsOverlap(added.layout, widget.layout)),
        ).toBe(false);
    });

    test("cancels outside or with Escape and keeps click-to-add working", async ({
        page,
        workspacePage,
        authorizePage,
    }) => {
        await workspacePage.openInteropabilityWorkspace(authorizePage);
        const initialCount = (await readSettledWorkspaceWidgets(workspacePage))
            .length;

        await workspacePage.widgetMenu.open();
        await workspacePage.widgetMenu.search("Core Chart");
        await workspacePage.widgetMenu.dragToPoint("core-chart", {
            x: 100,
            y: 420,
        });
        expect(
            (await workspacePage.readWorkspaceWidgets(WORKSPACE_ID)).length,
        ).toBe(initialCount);

        const target = await workspacePage.readGridCellPoint(
            8,
            4,
            WORKSPACE_ID,
        );
        await workspacePage.widgetMenu.dragToPoint("core-chart", target, {
            onMove: async () => {
                await expect(
                    page.getByTestId("wsgrid-drop-preview"),
                ).toBeVisible();
                await page.keyboard.press("Escape");
                await expect(
                    page.getByTestId("wsgrid-drop-preview"),
                ).toHaveCount(0);
            },
        });
        expect(
            (await workspacePage.readWorkspaceWidgets(WORKSPACE_ID)).length,
        ).toBe(initialCount);

        await page.getByTestId("wmenu-add-core-chart").click();
        await expect
            .poll(
                async () =>
                    (await workspacePage.readWorkspaceWidgets(WORKSPACE_ID))
                        .length,
            )
            .toBe(initialCount + 1);
    });

    test("maps drops through the scroll offset in scrolling layouts", async ({
        page,
        workspacePage,
        authorizePage,
    }) => {
        await workspacePage.openInteropabilityWorkspace(authorizePage);
        await workspacePage.enableScrollLayout();
        await workspacePage.dragFirstWidgetDown(0.85);
        await expect
            .poll(async () => {
                const metrics = await workspacePage.readLayoutMetrics();
                return metrics.gridScrollHeight > metrics.gridClientHeight;
            })
            .toBe(true);
        const scrollTop = await page.evaluate((gridSelector) => {
            const gridster = document.querySelector<HTMLElement>(
                `${gridSelector} [data-test="wsgrid-gridster"]`,
            );
            if (!gridster) {
                return 0;
            }
            gridster.scrollTop = Math.min(
                160,
                gridster.scrollHeight - gridster.clientHeight,
            );
            return gridster.scrollTop;
        }, ACTIVE_GRID);
        expect(scrollTop).toBeGreaterThan(0);

        await workspacePage.widgetMenu.open();
        await workspacePage.widgetMenu.search("Core Filter");
        const target = await workspacePage.readGridCellPoint(
            8,
            5,
            WORKSPACE_ID,
        );
        await workspacePage.widgetMenu.dragToPoint("core-filter", target);

        await expect
            .poll(async () => {
                const widgets =
                    await workspacePage.readWorkspaceWidgets(WORKSPACE_ID);
                const added = widgets.find(
                    (widget) => widget.type === "core-filter",
                );
                return added
                    ? { x: added.layout.x, y: added.layout.y }
                    : undefined;
            })
            .toEqual({ x: 8, y: 5 });
    });
});
