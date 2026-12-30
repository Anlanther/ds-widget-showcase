import { expect, test } from "../fixtures/app-fixture";
import { APP_URLS } from "../models/url.model";
import { countLifecycleRecords } from "../utils/configuration-fixtures";
import { CORE_WIDGET_CONTAINERS, waitForWidgetRemotes } from "../utils/remotes";

test.describe("showcase mobile portrait", () => {
    test.use({
        viewport: { width: 390, height: 844 },
        hasTouch: true,
        isMobile: true,
    });
    test.describe.configure({ mode: "serial", timeout: 120000 });

    test.beforeAll(async () => {
        await waitForWidgetRemotes();
    });

    test("authorize page and shell fit the viewport with touch-sized controls", async ({
        page,
        authorizePage,
        shellPage,
        workspacePage,
    }) => {
        await page.goto(APP_URLS.root);
        await expect(page).toHaveURL(/\/auth\/authorize/);
        await authorizePage.expectLoaded();
        await workspacePage.expectNoHorizontalOverflow();

        const personaBox = await page
            .getByTestId("auth-persona-admin")
            .boundingBox();
        expect(personaBox?.height).toBeGreaterThanOrEqual(44);

        await authorizePage.signIn();
        await shellPage.expectAppsDirectory();
        await workspacePage.expectNoHorizontalOverflow();

        await page.getByTestId("apps-view-my-apps").click();
        await expect(page.getByTestId("my-apps-heading")).toBeVisible();
        await workspacePage.expectNoHorizontalOverflow();
        await page.getByTestId("apps-view-directory").click();
        await expect(page.getByTestId("apps-heading")).toBeVisible();

        const accountButton = page.getByRole("button", {
            name: "Account and display settings",
        });
        await expect(accountButton).toBeVisible();
        await expect(
            page.getByRole("button", { name: "Help and release details" }),
        ).toBeVisible();
        await expect(
            page.getByRole("button", { name: /Notifications/ }),
        ).toBeVisible();
        const accountBox = await accountButton.boundingBox();
        expect(accountBox?.width).toBeGreaterThanOrEqual(44);
        expect(accountBox?.height).toBeGreaterThanOrEqual(44);
    });

    test("composition authoring page fits the viewport with touch controls", async ({
        page,
        authorizePage,
        compositionsPage,
        workspacePage,
    }) => {
        await page.goto(APP_URLS.root);
        await authorizePage.signIn();
        await expect(page.getByTestId("apps-heading")).toBeVisible();
        await compositionsPage.open();
        await workspacePage.expectNoHorizontalOverflow();

        await compositionsPage.edit("research-task-routing");
        await workspacePage.expectNoHorizontalOverflow();

        const saveBox = await page.getByTestId("compedit-save").boundingBox();
        expect(saveBox?.height).toBeGreaterThanOrEqual(44);
    });

    test("lifecycle console stacks without horizontal overflow on mobile", async ({
        page,
        authorizePage,
        lifecyclePage,
        workspacePage,
    }) => {
        await page.goto(APP_URLS.root);
        await authorizePage.signIn();
        await expect(page.getByTestId("apps-heading")).toBeVisible();
        await lifecyclePage.open();
        await expect(
            page.getByTestId("lifecycle-rows").locator("button"),
        ).toHaveCount(countLifecycleRecords());
        await workspacePage.expectNoHorizontalOverflow();
        const rowBox = await page
            .getByTestId("lifecycle-row-core-grid")
            .boundingBox();
        expect(rowBox?.height).toBeGreaterThanOrEqual(44);
    });

    test("workbench uses a fixed-height compact stack and drawer navigation", async ({
        page,
        authorizePage,
        workspacePage,
    }) => {
        await workspacePage.openInteropabilityWorkspace(authorizePage);
        const grid = workspacePage.activeGrid;

        await expect(grid.locator("gridster")).toHaveCount(0);
        const stack = grid.getByTestId("wsgrid-stack");
        await expect(stack).toBeVisible();
        await expect(page.getByTestId("workspace-compact-bar")).toBeVisible();
        await workspacePage.expectNoHorizontalOverflow();

        const metrics = await stack.evaluate((element) => ({
            clientHeight: element.clientHeight,
            overflowY: getComputedStyle(element).overflowY,
        }));
        expect(metrics.overflowY).toBe("auto");
        expect(metrics.clientHeight).toBeGreaterThan(100);

        await expect(
            page.getByRole("button", { name: /Move .* down/ }),
        ).toHaveCount(3);

        const stackItems = grid.getByTestId("wsgrid-stack-item");
        const firstHeading = await stackItems
            .nth(0)
            .getByRole("heading", { level: 2 })
            .textContent();
        const secondHeading = await stackItems
            .nth(1)
            .getByRole("heading", { level: 2 })
            .textContent();
        await stackItems
            .nth(0)
            .getByRole("button", { name: /Move .* down/ })
            .click();
        await expect
            .poll(async () =>
                (
                    await stackItems
                        .nth(0)
                        .getByRole("heading", { level: 2 })
                        .textContent()
                )?.trim(),
            )
            .toBe(secondHeading?.trim());
        expect(firstHeading?.trim()).not.toBe(secondHeading?.trim());

        await page.getByTestId("workspace-drawer-open").click();
        const drawer = page.getByTestId("workspace-drawer");
        await expect(drawer).toBeVisible();
        await expect(
            drawer.getByRole("heading", { name: "Workspaces" }),
        ).toBeVisible();
        await expect(drawer.getByTestId("wsidebar-scroll-layout")).toHaveCount(
            0,
        );

        await drawer.getByRole("button", { name: "Widgets" }).click();
        const menu = page.getByTestId("wmenu-root");
        await expect(menu).toBeVisible();
        await expect(menu).toHaveClass(/widget-menu--docked/);
        await expect(drawer).toHaveCount(0);

        await page.getByTestId("wmenu-close").click();
        await expect(menu).toHaveCount(0);
    });

    test("drags a widget from the docked menu onto the compact stack", async ({
        page,
        authorizePage,
        workspacePage,
    }) => {
        await workspacePage.openInteropabilityWorkspace(authorizePage);
        const grid = workspacePage.activeGrid;
        const stack = grid.getByTestId("wsgrid-stack");
        await expect(stack).toBeVisible();
        const before = await grid.getByTestId("wsgrid-stack-item").count();

        await page.getByTestId("workspace-drawer-open").click();
        const drawer = page.getByTestId("workspace-drawer");
        await expect(drawer).toBeVisible();
        await drawer.getByRole("button", { name: "Widgets" }).click();
        const menu = page.getByTestId("wmenu-root");
        await expect(menu).toHaveClass(/widget-menu--docked/);
        await workspacePage.widgetMenu.search("Core Chart");

        const item = page.getByTestId("wmenu-add-core-chart");
        await expect(item).toBeVisible();
        const itemBox = await item.boundingBox();
        const stackBox = await stack.boundingBox();
        if (!itemBox || !stackBox) {
            throw new Error(
                "Unable to measure the widget drag source or stack.",
            );
        }
        expect(itemBox.width).toBeGreaterThanOrEqual(44);
        expect(itemBox.height).toBeGreaterThanOrEqual(44);

        const start = {
            x: itemBox.x + itemBox.width / 2,
            y: itemBox.y + itemBox.height / 2,
        };
        const target = {
            x: stackBox.x + stackBox.width / 2,
            y: stackBox.y + stackBox.height / 2,
        };
        const touchPoint = (x: number, y: number) => ({
            x,
            y,
            id: 1,
            radiusX: 1,
            radiusY: 1,
            force: 1,
        });
        const client = await page.context().newCDPSession(page);
        await client.send("Input.dispatchTouchEvent", {
            type: "touchStart",
            touchPoints: [touchPoint(start.x, start.y)],
        });
        await client.send("Input.dispatchTouchEvent", {
            type: "touchMove",
            touchPoints: [touchPoint(start.x + 8, start.y + 8)],
        });
        await expect(menu).toHaveClass(/widget-menu--dragging-widget/);
        for (const fraction of [0.25, 0.5, 0.75, 1]) {
            await client.send("Input.dispatchTouchEvent", {
                type: "touchMove",
                touchPoints: [
                    touchPoint(
                        start.x + (target.x - start.x) * fraction,
                        start.y + (target.y - start.y) * fraction,
                    ),
                ],
            });
        }
        await expect(page.getByTestId("wsgrid-drop-preview")).toBeVisible();
        await client.send("Input.dispatchTouchEvent", {
            type: "touchEnd",
            touchPoints: [],
        });
        await expect(grid.getByTestId("wsgrid-stack-item")).toHaveCount(
            before + 1,
        );
        await expect(menu).toBeVisible();
        await expect(menu).not.toHaveClass(/widget-menu--dragging-widget/);
        await workspacePage.expectNoHorizontalOverflow();
    });

    test("dialogs become bottom sheets and inputs avoid mobile zoom", async ({
        page,
        authorizePage,
        shellPage,
        workspacePage,
    }) => {
        await page.emulateMedia({ reducedMotion: "reduce" });
        await page.goto(APP_URLS.root);
        await authorizePage.signIn();
        await shellPage.expectAppsDirectory();
        await page.getByTestId("apps-create").click();

        const dialog = page.locator(".ds-dialog");
        await expect(dialog).toBeVisible();
        await workspacePage.expectNoHorizontalOverflow();

        const metrics = await dialog.evaluate((element) => {
            const rect = element.getBoundingClientRect();
            const input = element.querySelector("input");
            return {
                bottom: rect.bottom,
                width: rect.width,
                viewportWidth: window.innerWidth,
                viewportHeight: window.innerHeight,
                inputFontSize: input
                    ? Number.parseFloat(getComputedStyle(input).fontSize)
                    : 0,
            };
        });
        expect(metrics.width).toBeGreaterThanOrEqual(metrics.viewportWidth - 1);
        expect(
            Math.abs(metrics.bottom - metrics.viewportHeight),
        ).toBeLessThanOrEqual(1);
        expect(metrics.inputFontSize).toBeGreaterThanOrEqual(16);
    });

    test("widget dialogs remain bottom sheets without resize or maximize controls", async ({
        page,
        authorizePage,
        workspacePage,
    }) => {
        await page.emulateMedia({ reducedMotion: "reduce" });
        await page.goto(APP_URLS.root);
        await authorizePage.signIn();
        await page.getByTestId("app-card-orders").click();
        await expect(
            page.getByTestId("core-grid-root").locator(".ag-row").first(),
        ).toBeVisible({ timeout: 15000 });
        await page
            .getByTestId("core-grid-root")
            .locator(".ag-row")
            .first()
            .locator('.ag-cell[col-id="reference"]')
            .click();

        const dialog = page.getByRole("dialog", {
            name: "Order ORD-2026-1001",
        });
        await expect(dialog).toBeVisible();
        await expect(dialog.getByRole("separator")).toHaveCount(0);
        await expect(
            dialog.getByRole("button", { name: "Maximize dialog" }),
        ).toHaveCount(0);
        await workspacePage.expectNoHorizontalOverflow();

        const metrics = await dialog.evaluate((element) => {
            const rect = element.getBoundingClientRect();
            return {
                bottom: rect.bottom,
                width: rect.width,
                viewportWidth: window.innerWidth,
                viewportHeight: window.innerHeight,
            };
        });
        expect(metrics.width).toBeGreaterThanOrEqual(metrics.viewportWidth - 1);
        expect(
            Math.abs(metrics.bottom - metrics.viewportHeight),
        ).toBeLessThanOrEqual(1);

        const closeButton = dialog.getByRole("button", {
            name: "Close dialog",
        });
        const closeBox = await closeButton.boundingBox();
        expect(closeBox?.width).toBeGreaterThanOrEqual(44);
        expect(closeBox?.height).toBeGreaterThanOrEqual(44);
        await closeButton.click();
        await expect(dialog).toHaveCount(0);
    });

    test("user menu stays within the viewport", async ({
        page,
        authorizePage,
    }) => {
        await page.goto(APP_URLS.root);
        await authorizePage.signIn();
        await page
            .getByRole("button", { name: "Account and display settings" })
            .click();

        const menu = page.getByRole("menu");
        await expect(menu).toBeVisible();
        const metrics = await menu.evaluate((element) => {
            const rect = element.getBoundingClientRect();
            return {
                top: rect.top,
                left: rect.left,
                right: rect.right,
                bottom: rect.bottom,
                viewportWidth: window.innerWidth,
                viewportHeight: window.innerHeight,
            };
        });
        expect(metrics.left).toBeGreaterThanOrEqual(0);
        expect(metrics.top).toBeGreaterThanOrEqual(0);
        expect(metrics.right).toBeLessThanOrEqual(metrics.viewportWidth + 1);
        expect(metrics.bottom).toBeLessThanOrEqual(metrics.viewportHeight + 1);
    });

    test("release details popup stays within the viewport and scrolls", async ({
        page,
        authorizePage,
        shellPage,
        workspacePage,
    }) => {
        await page.goto(APP_URLS.root);
        await authorizePage.signIn();
        await shellPage.expectAppsDirectory();
        await shellPage.openReleaseDetails();

        const dialog = page.getByRole("dialog", { name: "Release details" });
        await expect(dialog).toBeVisible();
        await workspacePage.expectNoHorizontalOverflow();

        const metrics = await dialog.evaluate((element) => {
            const rect = element.getBoundingClientRect();
            const body =
                element.querySelector<HTMLElement>(".ds-popover__body");
            return {
                top: rect.top,
                left: rect.left,
                right: rect.right,
                bottom: rect.bottom,
                viewportWidth: window.innerWidth,
                viewportHeight: window.innerHeight,
                bodyOverflowY: body ? getComputedStyle(body).overflowY : "",
            };
        });
        expect(metrics.left).toBeGreaterThanOrEqual(0);
        expect(metrics.top).toBeGreaterThanOrEqual(0);
        expect(metrics.right).toBeLessThanOrEqual(metrics.viewportWidth + 1);
        expect(metrics.bottom).toBeLessThanOrEqual(metrics.viewportHeight + 1);
        expect(metrics.bodyOverflowY).toBe("auto");
        await shellPage.closeReleaseDetails();
    });
});

test.describe("showcase mobile landscape", () => {
    test.use({
        viewport: { width: 844, height: 390 },
        hasTouch: true,
        isMobile: true,
    });
    test.describe.configure({ mode: "serial", timeout: 120000 });

    test.beforeAll(async () => {
        await waitForWidgetRemotes(CORE_WIDGET_CONTAINERS);
    });

    test("compact workspace keeps the shell fixed to the viewport", async ({
        page,
        authorizePage,
        workspacePage,
    }) => {
        await workspacePage.openInteropabilityWorkspace(authorizePage);
        await expect(
            workspacePage.activeGrid.getByTestId("wsgrid-stack"),
        ).toBeVisible();
        await workspacePage.expectNoHorizontalOverflow();

        const metrics = await page.evaluate(() => ({
            viewportHeight: window.innerHeight,
            documentHeight: document.documentElement.scrollHeight,
            shellHeight:
                document
                    .querySelector<HTMLElement>(".shell")
                    ?.getBoundingClientRect().height ?? 0,
        }));
        expect(metrics.documentHeight).toBeLessThanOrEqual(
            metrics.viewportHeight + 1,
        );
        expect(
            Math.abs(metrics.shellHeight - metrics.viewportHeight),
        ).toBeLessThanOrEqual(1);
    });
});
