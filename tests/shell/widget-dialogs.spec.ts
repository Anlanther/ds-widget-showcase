import type { Page } from "@playwright/test";
import { expect, test } from "../fixtures/app-fixture";
import { APP_URLS } from "../models/url.model";
import type { AuthorizePage } from "../pages/authorize-page";
import { waitForWidgetRemotes } from "../utils/remotes";

interface HostCommandResult {
    readonly ok: boolean;
    readonly reason?: string;
}

interface ShowcaseDebugBridge {
    readonly hostBridge: {
        execute(command: unknown): HostCommandResult;
    };
    readonly catalog: {
        entryFor(type: string): unknown;
    };
}

async function executeCommand(
    page: Page,
    command: unknown,
): Promise<HostCommandResult> {
    return page.evaluate((payload) => {
        const bridge = (
            globalThis as unknown as { __showcase?: ShowcaseDebugBridge }
        ).__showcase;
        if (!bridge) {
            throw new Error("The showcase debug bridge is unavailable.");
        }
        return bridge.hostBridge.execute(payload);
    }, command);
}

async function openOrdersWorkspace(
    page: Page,
    authorizePage: AuthorizePage,
): Promise<void> {
    await page.goto(APP_URLS.root);
    await authorizePage.signIn();
    await page.getByTestId("app-card-orders").click();
    await expect(page.getByTestId("shell-tab-orders")).toBeVisible();
    await expect(
        page.getByTestId("core-grid-root").locator(".ag-row").first(),
    ).toBeVisible({ timeout: 15000 });
}

async function clickOrderCell(page: Page, rowIndex = 0): Promise<void> {
    await page
        .getByTestId("core-grid-root")
        .locator(".ag-row")
        .nth(rowIndex)
        .locator('.ag-cell[col-id="reference"]')
        .click();
}

async function dialogBox(page: Page, name: string) {
    const dialog = page.getByRole("dialog", { name });
    await expect(dialog).toBeVisible();
    await dialog.evaluate(async (element) => {
        await Promise.all(
            element
                .getAnimations()
                .map((animation) => animation.finished.catch(() => undefined)),
        );
    });
    const box = await dialog.boundingBox();
    if (!box) {
        throw new Error(`Dialog "${name}" has no bounding box.`);
    }
    return { dialog, box };
}

async function readDialogStateKeys(page: Page): Promise<readonly string[]> {
    return page.evaluate(async () => {
        const response = await fetch("/api/me/widget-state");
        const payload = (await response.json()) as Record<string, unknown>;
        return Object.keys(payload)
            .map((key) => decodeURIComponent(key))
            .filter((key) => key.includes("dialog:"));
    });
}

test.describe("widget dialogs", () => {
    test.describe.configure({ timeout: 180000 });

    test.beforeAll(async () => {
        await waitForWidgetRemotes();
    });

    test("opens core-chart from a core-grid cell with order context", async ({
        page,
        authorizePage,
    }) => {
        await openOrdersWorkspace(page, authorizePage);
        await clickOrderCell(page);

        const { dialog } = await dialogBox(page, "Order ORD-2026-1001");
        await expect(page.getByTestId("wdialog-root")).toHaveCount(1);
        await expect(dialog.getByTestId("wdialog-content")).toBeVisible();
        await expect(dialog.getByTestId("core-chart-root")).toHaveCount(1);
        await expect(dialog.locator(".highcharts-root")).toBeVisible({
            timeout: 20000,
        });
        await expect(
            dialog.getByTestId("core-chart-dialog-context"),
        ).toHaveText("Order ORD-2026-1001 - ACME");
        await expect(dialog.locator(".highcharts-subtitle")).toContainText(
            "Order ORD-2026-1001 - ACME",
        );

        await dialog.getByRole("button", { name: "Close dialog" }).click();
        await expect(dialog).toHaveCount(0);
    });

    test("opens core-doc-viewer with safe source context and rejects overlong context values", async ({
        page,
        authorizePage,
    }) => {
        await openOrdersWorkspace(page, authorizePage);

        const overlong = await executeCommand(page, {
            type: "widget.openDialog",
            widgetType: "core-doc-viewer",
            context: {
                url: `https://example.com/${"a".repeat(2040)}`,
                kind: "pdf",
            },
        });
        expect(overlong.ok).toBe(false);
        expect(overlong.reason).toContain("2048");
        await expect(page.getByRole("dialog")).toHaveCount(0);

        const opened = await executeCommand(page, {
            type: "widget.openDialog",
            widgetType: "core-doc-viewer",
            title: "Mock source document",
            context: {
                url: "http://localhost:4300/",
                title: "Mock source document",
                kind: "pdf",
            },
            size: { width: 960, height: 720 },
        });
        expect(opened).toEqual({ ok: true });

        const dialog = page.getByRole("dialog", {
            name: "Mock source document",
        });
        await expect(dialog.getByTestId("core-doc-viewer-root")).toBeVisible();
        await expect(dialog.getByTestId("core-doc-viewer-kind")).toHaveText(
            "PDF",
        );
        await expect(dialog.getByTestId("core-doc-viewer-title")).toHaveText(
            "Mock source document",
        );
        await expect(dialog.getByTestId("core-doc-viewer-pdf")).toHaveAttribute(
            "src",
            "http://localhost:4300/",
        );

        await dialog.getByRole("button", { name: "Close dialog" }).click();
        await expect(dialog).toHaveCount(0);
    });

    test("ignores action-column clicks and clicks while editing", async ({
        page,
        authorizePage,
    }) => {
        await openOrdersWorkspace(page, authorizePage);
        await page.getByTestId("core-grid-edit").locator("button").click();
        await clickOrderCell(page);
        await expect(page.getByRole("dialog")).toHaveCount(0);
        await page.getByTestId("core-grid-cancel").locator("button").click();

        const grid = page.getByTestId("core-grid-root");
        await grid
            .locator(".ag-body-horizontal-scroll-viewport")
            .evaluate((element) => {
                const viewport = element as HTMLElement;
                viewport.scrollLeft = viewport.scrollWidth;
                viewport.dispatchEvent(new Event("scroll"));
            });
        const firstRow = grid.locator(".ag-row").first();
        const broadcast = firstRow.getByRole("button", { name: "Broadcast" });
        await expect(broadcast).toBeVisible();
        await broadcast.click();
        await expect(page.getByRole("dialog")).toHaveCount(0);
    });

    test("resizes with pointer and keyboard, remembers size, and restores focus", async ({
        page,
        authorizePage,
    }) => {
        await openOrdersWorkspace(page, authorizePage);
        await clickOrderCell(page);

        const { dialog, box } = await dialogBox(page, "Order ORD-2026-1001");
        await expect(
            dialog.getByRole("separator", {
                name: "Resize dialog width",
                exact: true,
            }),
        ).toBeVisible();
        await expect(
            dialog.getByRole("separator", {
                name: "Resize dialog height",
                exact: true,
            }),
        ).toBeVisible();
        const corner = dialog.getByRole("separator", {
            name: "Resize dialog width and height",
            exact: true,
        });
        const cornerBox = await corner.boundingBox();
        if (!cornerBox) {
            throw new Error("Resize corner has no bounding box.");
        }
        await page.mouse.move(
            cornerBox.x + cornerBox.width / 2,
            cornerBox.y + cornerBox.height / 2,
        );
        await page.mouse.down();
        await page.mouse.move(
            cornerBox.x + cornerBox.width / 2 + 80,
            cornerBox.y + cornerBox.height / 2 + 60,
            { steps: 10 },
        );
        await page.mouse.up();

        let resizedWidth = box.width;
        let resizedHeight = box.height;
        await expect
            .poll(async () => {
                const next = await dialog.boundingBox();
                resizedWidth = next?.width ?? 0;
                resizedHeight = next?.height ?? 0;
                return {
                    grewWidth: resizedWidth > box.width + 60,
                    grewHeight: resizedHeight > box.height + 40,
                };
            })
            .toEqual({ grewWidth: true, grewHeight: true });

        const east = dialog.getByRole("separator", {
            name: "Resize dialog width",
            exact: true,
        });
        await east.focus();
        await page.keyboard.press("ArrowLeft");
        await expect
            .poll(async () => (await dialog.boundingBox())?.width ?? 0)
            .toBeLessThan(resizedWidth - 8);

        const widthAfterKeyboard =
            (await dialog.boundingBox())?.width ?? resizedWidth;
        await dialog.getByRole("button", { name: "Close dialog" }).click();
        await expect(dialog).toHaveCount(0);
        await expect
            .poll(() =>
                page.evaluate(() =>
                    Boolean(
                        document.activeElement?.closest(
                            '[data-test="core-grid-root"]',
                        ),
                    ),
                ),
            )
            .toBe(true);

        await clickOrderCell(page);
        const reopened = await dialogBox(page, "Order ORD-2026-1001");
        expect(reopened.box.width).toBeGreaterThan(widthAfterKeyboard - 24);
        expect(reopened.box.height).toBeGreaterThan(resizedHeight - 24);
        await reopened.dialog
            .getByRole("button", { name: "Close dialog" })
            .click();
    });

    test("maximizes, restores, and closes with Escape and backdrop", async ({
        page,
        authorizePage,
    }) => {
        await openOrdersWorkspace(page, authorizePage);
        await clickOrderCell(page);

        const { dialog, box } = await dialogBox(page, "Order ORD-2026-1001");
        await dialog.getByRole("button", { name: "Maximize dialog" }).click();
        await expect(
            dialog.getByRole("button", { name: "Restore dialog" }),
        ).toBeVisible();
        await expect(dialog.getByRole("separator")).toHaveCount(0);
        await expect
            .poll(async () => {
                const next = await dialog.boundingBox();
                return {
                    wide: (next?.width ?? 0) > box.width + 100,
                    tall: (next?.height ?? 0) > box.height + 100,
                    nearOrigin: (next?.x ?? 99) <= 20 && (next?.y ?? 99) <= 20,
                };
            })
            .toEqual({ wide: true, tall: true, nearOrigin: true });

        await dialog.getByRole("button", { name: "Restore dialog" }).click();
        await expect(
            dialog.getByRole("button", { name: "Maximize dialog" }),
        ).toBeVisible();
        await expect
            .poll(async () => {
                const next = await dialog.boundingBox();
                return {
                    widthRestored:
                        Math.abs((next?.width ?? 0) - box.width) <= 4,
                    heightRestored:
                        Math.abs((next?.height ?? 0) - box.height) <= 4,
                };
            })
            .toEqual({ widthRestored: true, heightRestored: true });

        await page.keyboard.press("Escape");
        await expect(page.getByRole("dialog")).toHaveCount(0);

        await clickOrderCell(page);
        await dialogBox(page, "Order ORD-2026-1001");
        await page.mouse.click(5, 5);
        await expect(page.getByRole("dialog")).toHaveCount(0);
    });

    test("closes the topmost stacked dialog first", async ({
        page,
        authorizePage,
    }) => {
        await openOrdersWorkspace(page, authorizePage);
        await clickOrderCell(page);
        await dialogBox(page, "Order ORD-2026-1001");

        const result = await executeCommand(page, {
            type: "widget.openDialog",
            widgetType: "core-chart",
            title: "Stacked order dialog",
            context: {
                orderId: "ord-1002",
                reference: "ORD-2026-1002",
                instrumentId: "inst-eq-globex",
                symbol: "GLBX",
            },
        });
        expect(result).toEqual({ ok: true });
        await expect(page.getByRole("dialog")).toHaveCount(2);
        const stacked = page.getByRole("dialog", {
            name: "Stacked order dialog",
        });
        await expect(stacked).toBeVisible();
        await expect(
            stacked.getByTestId("core-chart-dialog-context"),
        ).toHaveText("Order ORD-2026-1002 - GLBX");

        await page.keyboard.press("Escape");
        await expect(page.getByRole("dialog")).toHaveCount(1);
        await expect(stacked).toHaveCount(0);
        await expect(
            page.getByRole("dialog", { name: "Order ORD-2026-1001" }),
        ).toBeVisible();
    });

    test("rejects missing, disabled, and hidden targets without rendering", async ({
        page,
        authorizePage,
    }) => {
        await openOrdersWorkspace(page, authorizePage);
        const missing = await executeCommand(page, {
            type: "widget.openDialog",
            widgetType: "missing-widget",
        });
        expect(missing.ok).toBe(false);
        expect(missing.reason).toContain("was not found");
        await expect(page.getByRole("dialog")).toHaveCount(0);

        const invalid = await executeCommand(page, {
            type: "widget.openDialog",
            widgetType: "core-chart",
            context: { orderId: 42 },
        });
        expect(invalid.ok).toBe(false);
        expect(invalid.reason).toContain("context");

        const bridgeAvailable = await page.evaluate(() =>
            Boolean(
                (globalThis as unknown as { __showcase?: unknown }).__showcase,
            ),
        );
        expect(bridgeAvailable).toBe(true);
        await page.evaluate(() => {
            const target = (
                globalThis as unknown as { __showcase?: ShowcaseDebugBridge }
            ).__showcase;
            if (!target) {
                return;
            }
            const catalog = target.catalog as {
                entryFor: (type: string) => unknown;
                __originalEntryFor?: unknown;
            };
            const original = catalog.entryFor.bind(target.catalog);
            catalog.entryFor = (type: string) => {
                const entry = original(type) as
                    Record<string, unknown> | undefined;
                if (type === "core-chart" && entry) {
                    return {
                        ...entry,
                        disabled: true,
                        disabledReason: "Disabled for dialog test",
                    };
                }
                return entry;
            };
        });
        const disabled = await executeCommand(page, {
            type: "widget.openDialog",
            widgetType: "core-chart",
        });
        await page.evaluate(() => {
            const target = (
                globalThis as unknown as { __showcase?: ShowcaseDebugBridge }
            ).__showcase;
            if (!target) {
                return;
            }
            delete (target.catalog as { entryFor?: unknown }).entryFor;
        });
        expect(disabled).toEqual({
            ok: false,
            reason: "Disabled for dialog test",
        });
        await expect(page.getByRole("dialog")).toHaveCount(0);
    });

    test("rejects hidden targets and allows locked targets in read-only mode", async ({
        page,
        authorizePage,
    }) => {
        await page.goto(APP_URLS.root);
        await authorizePage.signInAs("viewer");
        await expect(page.getByTestId("apps-heading")).toBeVisible();
        await page.getByTestId("app-card-research-workspace").click();
        await expect(
            page.locator('[data-test="secsearch-root"]:visible'),
        ).toBeVisible();
        await expect(page.getByTestId("wframe-loading")).toHaveCount(0);

        const hidden = await executeCommand(page, {
            type: "widget.openDialog",
            widgetType: "credit-ratings",
        });
        expect(hidden).toEqual({
            ok: false,
            reason: "Credit ratings require research access.",
        });
        await expect(page.getByRole("dialog")).toHaveCount(0);

        const locked = await executeCommand(page, {
            type: "widget.openDialog",
            widgetType: "security-search",
        });
        expect(locked).toEqual({ ok: true });
        const dialog = page.getByRole("dialog", { name: "Security Search" });
        await expect(dialog).toBeVisible();
        await expect(dialog.getByTestId("wframe-edit")).toHaveCount(0);
        await expect(dialog.getByTestId("wframe-remove")).toHaveCount(0);
        await dialog.getByRole("button", { name: "Close dialog" }).click();
    });

    test("prunes transient dialog widget state after close", async ({
        page,
        authorizePage,
    }) => {
        await openOrdersWorkspace(page, authorizePage);
        await clickOrderCell(page);
        const { dialog } = await dialogBox(page, "Order ORD-2026-1001");
        const chart = dialog.getByTestId("core-chart-root");
        await expect(chart.locator(".highcharts-root")).toBeVisible({
            timeout: 20000,
        });
        await chart
            .getByTestId("core-chart-mode-order-mix")
            .locator("button")
            .click();
        const openStatus = chart
            .locator(".highcharts-legend-item")
            .filter({ hasText: "Open" });
        await expect(openStatus).toBeVisible({ timeout: 15000 });
        await openStatus.click();
        await expect
            .poll(async () => (await readDialogStateKeys(page)).length)
            .toBeGreaterThan(0);

        await dialog.getByRole("button", { name: "Close dialog" }).click();
        await expect(dialog).toHaveCount(0);
        await expect
            .poll(async () => await readDialogStateKeys(page), {
                timeout: 10000,
            })
            .toEqual([]);
    });

    test("closes dialogs when the active tab or workspace changes", async ({
        page,
        authorizePage,
    }) => {
        await openOrdersWorkspace(page, authorizePage);
        await clickOrderCell(page);
        await dialogBox(page, "Order ORD-2026-1001");

        const opened = await executeCommand(page, {
            type: "app.open",
            appId: "builtin:console-lab",
        });
        expect(opened).toEqual({ ok: true });
        await expect(page.getByRole("dialog")).toHaveCount(0);

        await page.goto(APP_URLS.apps);
        await page.getByTestId("app-card-console-lab").click();
        await expect(page.getByTestId("sconsole-root")).toBeVisible();
        const consoleDialog = await executeCommand(page, {
            type: "widget.openDialog",
            widgetType: "core-chart",
            title: "Console chart",
        });
        expect(consoleDialog).toEqual({ ok: true });
        await dialogBox(page, "Console chart");

        const switched = await executeCommand(page, {
            type: "app.open",
            appId: "builtin:console-lab",
            workspaceId: "app:builtin:console-lab:activity",
        });
        expect(switched).toEqual({ ok: true });
        await expect(page.getByRole("dialog")).toHaveCount(0);
        await expect(page.getByTestId("wsidebar-nav-activity")).toContainText(
            "Activity",
        );
    });

    test("keeps target widgets on the active workspace channel", async ({
        page,
        authorizePage,
        workspacePage,
    }) => {
        await workspacePage.openConsoleLab(authorizePage);
        await page.getByTestId("wsidebar-nav-activity").click();
        await expect(
            page.locator('[data-test="sendmsg-root"]:visible'),
        ).toBeVisible();
        await expect(page.getByTestId("wframe-loading")).toHaveCount(0);

        const subscriber = await executeCommand(page, {
            type: "widget.openDialog",
            widgetType: "receive-message",
        });
        expect(subscriber).toEqual({ ok: true });
        const receiveDialog = page.getByRole("dialog", {
            name: "Receive Message",
        });
        await expect(receiveDialog).toBeVisible();
        const dialogReceiver = receiveDialog
            .locator('[data-test="recvmsg-root"]')
            .first();
        await expect(dialogReceiver).toBeVisible({ timeout: 15000 });

        const sendWidget = page.locator('[data-test="sendmsg-root"]:visible');
        await sendWidget
            .getByTestId("sendmsg-text")
            .locator("input")
            .fill("Dialog channel subscription");
        // The modal dialog backdrop covers the workspace send button.
        await sendWidget
            .getByTestId("sendmsg-send")
            .locator("button")
            .dispatchEvent("click");
        await expect(
            dialogReceiver.getByText("Dialog channel subscription"),
        ).toBeVisible();
        await receiveDialog
            .getByRole("button", { name: "Close dialog" })
            .click();
        await expect(receiveDialog).toHaveCount(0);

        const publisher = await executeCommand(page, {
            type: "widget.openDialog",
            widgetType: "core-chart",
        });
        expect(publisher).toEqual({ ok: true });
        const chartDialog = page.getByRole("dialog", { name: "Core Chart" });
        const dialogChart = chartDialog.getByTestId("core-chart-root");
        await expect(dialogChart.locator(".highcharts-root")).toBeVisible({
            timeout: 20000,
        });
        await dialogChart
            .getByTestId("core-chart-mode-quote-volume")
            .locator("button")
            .click();
        const firstColumn = dialogChart
            .locator(".highcharts-series .highcharts-point")
            .first();
        await expect(firstColumn).toBeVisible({ timeout: 15000 });
        await firstColumn.click({ force: true });
        await expect(
            page
                .locator('[data-test="msglog-root"]:visible')
                .getByText('Chart point "EURUSD" in Quote volume: 24500000'),
        ).toBeVisible();
        await chartDialog.getByRole("button", { name: "Close dialog" }).click();
    });

    test("moves the dialog from the frame handle and supports disabling movement", async ({
        page,
        authorizePage,
    }) => {
        await openOrdersWorkspace(page, authorizePage);
        await clickOrderCell(page);
        const { dialog, box } = await dialogBox(page, "Order ORD-2026-1001");
        const moveHandle = dialog.getByTestId("wframe-move");
        await expect(moveHandle).toBeVisible();
        const handleBox = await moveHandle.boundingBox();
        if (!handleBox) {
            throw new Error("The dialog move handle has no bounding box.");
        }
        await page.mouse.move(
            handleBox.x + handleBox.width / 2,
            handleBox.y + handleBox.height / 2,
        );
        await page.mouse.down();
        await page.mouse.move(
            handleBox.x + handleBox.width / 2 + 40,
            handleBox.y + handleBox.height / 2 + 30,
        );
        await page.mouse.up();
        await expect
            .poll(async () => (await dialog.boundingBox())?.x ?? 0)
            .toBeGreaterThan(box.x);
        await dialog.getByRole("button", { name: "Close dialog" }).click();
        await expect(dialog).toHaveCount(0);

        const fixed = await executeCommand(page, {
            type: "widget.openDialog",
            widgetType: "core-chart",
            title: "Fixed dialog",
            movable: false,
        });
        expect(fixed).toEqual({ ok: true });
        const fixedDialog = page.getByRole("dialog", { name: "Fixed dialog" });
        await expect(fixedDialog).toBeVisible();
        await expect(fixedDialog.getByTestId("wframe-move")).toHaveCount(0);
        await fixedDialog.getByRole("button", { name: "Close dialog" }).click();
    });

    test("prompts for confirmation before closing and allows cancellation", async ({
        page,
        authorizePage,
    }) => {
        await openOrdersWorkspace(page, authorizePage);
        const result = await executeCommand(page, {
            type: "widget.openDialog",
            widgetType: "core-chart",
            title: "Guarded dialog",
            confirmClose: true,
        });
        expect(result).toEqual({ ok: true });
        const dialog = page.getByRole("dialog", { name: "Guarded dialog" });
        await expect(dialog).toBeVisible();
        await dialog.getByRole("button", { name: "Close dialog" }).click();
        const confirm = page.getByRole("dialog", { name: "Close dialog?" });
        await expect(confirm).toBeVisible();
        await confirm.getByTestId("wdialog-confirm-cancel").click();
        await expect(confirm).toHaveCount(0);
        await expect(dialog).toBeVisible();
        await dialog.getByRole("button", { name: "Close dialog" }).click();
        await page.getByTestId("wdialog-confirm-close").click();
        await expect(dialog).toHaveCount(0);
        await expect(confirm).toHaveCount(0);
    });

    test("surfaces widget action notices through the snackbar", async ({
        page,
        authorizePage,
        workspacePage,
    }) => {
        await workspacePage.openConsoleLab(authorizePage);
        await page.getByTestId("wsidebar-nav-activity").click();
        const result = await executeCommand(page, {
            type: "widget.openDialog",
            widgetType: "core-chart",
        });
        expect(result).toEqual({ ok: true });
        const dialog = page.getByRole("dialog", { name: "Core Chart" });
        const chart = dialog.getByTestId("core-chart-root");
        await expect(chart.locator(".highcharts-root")).toBeVisible({
            timeout: 20000,
        });
        await chart
            .getByTestId("core-chart-mode-quote-volume")
            .locator("button")
            .click();
        const firstPoint = chart
            .locator(".highcharts-series .highcharts-point")
            .first();
        await expect(firstPoint).toBeVisible({ timeout: 15000 });
        await firstPoint.click({ force: true });
        await expect(
            page
                .locator(".ds-snackbar__message")
                .filter({ hasText: /Chart point/ })
                .last(),
        ).toBeVisible();
    });
});
