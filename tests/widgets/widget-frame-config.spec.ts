import type { Locator, Page } from "@playwright/test";
import { expect, test } from "../fixtures/app-fixture";
import { ACTIVE_GRID } from "../models/layout.model";
import { readWorkspaceWidgets } from "../utils/backend";
import { waitForWidgetRemotes } from "../utils/remotes";

const TRANSPARENT = "rgba(0, 0, 0, 0)";

interface ElementStyles {
    readonly backgroundColor: string;
    readonly borderBottomColor: string;
    readonly borderTopColor: string;
    readonly boxShadow: string;
}

async function stylesOf(element: Locator): Promise<ElementStyles> {
    return element.evaluate((node) => {
        const style = getComputedStyle(node);
        return {
            backgroundColor: style.backgroundColor,
            borderBottomColor: style.borderBottomColor,
            borderTopColor: style.borderTopColor,
            boxShadow: style.boxShadow,
        };
    });
}

async function readFrameOverride(
    page: Page,
    workspaceId: string,
    widgetType: string,
) {
    const widgets = await readWorkspaceWidgets(page, workspaceId);
    return widgets.find((widget) => widget.type === widgetType)?.frame;
}

async function openWidgetEditor(page: Page, placement: Locator) {
    await placement.getByTestId("wframe-edit").locator("button").click();
    const dialog = page.getByRole("dialog", { name: "Edit widget" });
    await expect(dialog).toBeVisible();
    return dialog;
}

test.describe("widget frame configuration", () => {
    test.describe.configure({ timeout: 180000 });

    test.beforeAll(async () => {
        await waitForWidgetRemotes([
            "widgets_core_grid",
            "widgets_core_chart",
            "widgets_send_message",
            "widgets_receive_message",
            "widgets_message_logger",
        ]);
    });

    test("hides the header, disables collapse and applies transparent styling per placement", async ({
        page,
        authorizePage,
        workspacePage,
    }) => {
        await workspacePage.openDashboardWorkspace(authorizePage);
        const workspaceId = "app:core-dashboard:typical-dashboard";
        const gridster = page.locator(
            `${ACTIVE_GRID} [data-test="wsgrid-gridster"]`,
        );
        const chartItem = gridster
            .locator('[data-test="wsgrid-item"]')
            .filter({ has: page.getByTestId("core-chart-root") });
        const gridItem = gridster
            .locator('[data-test="wsgrid-item"]')
            .filter({ has: page.getByTestId("core-grid-root") });
        await expect(chartItem).toHaveCount(1);
        await expect(gridItem).toHaveCount(1);

        const chartShell = chartItem.getByTestId("wframe-shell");

        const dialog = await openWidgetEditor(page, chartItem);
        const hideHeaderSwitch = dialog.getByRole("switch", {
            name: "Hide header",
        });
        const transparentSwitch = dialog.getByRole("switch", {
            name: "Transparent background",
        });
        await expect(hideHeaderSwitch).toHaveAttribute("aria-checked", "false");
        await expect(transparentSwitch).toHaveAttribute(
            "aria-checked",
            "false",
        );
        await hideHeaderSwitch.click();
        await transparentSwitch.click();
        await expect(hideHeaderSwitch).toHaveAttribute("aria-checked", "true");
        await expect(transparentSwitch).toHaveAttribute("aria-checked", "true");
        await dialog.getByTestId("wgedit-save").locator("button").click();
        await expect(dialog).toBeHidden();

        await expect(chartShell).toHaveAttribute("data-headerless", "true");
        await expect(chartShell).not.toHaveAttribute("data-collapsed", "true");
        await expect(chartItem.getByTestId("wframe-header")).toHaveCount(0);
        await expect(chartItem.getByTestId("wframe-edit")).toBeVisible();
        await expect(chartItem.getByTestId("wframe-remove")).toHaveCount(0);
        await expect(
            chartItem.getByTestId("wframe-collapse-toggle"),
        ).toHaveCount(0);
        await expect(chartItem.locator(".widget-drag-handle")).toHaveCount(0);
        await expect(chartItem.getByTestId("wframe-content")).toBeVisible();
        await expect(chartItem.locator(".handle-s")).toHaveCount(1);

        await expect
            .poll(async () => (await stylesOf(chartShell)).backgroundColor)
            .toBe(TRANSPARENT);
        await expect
            .poll(async () => (await stylesOf(chartShell)).boxShadow)
            .toBe("none");
        await expect
            .poll(async () => (await stylesOf(chartShell)).borderTopColor)
            .toBe(TRANSPARENT);

        await expect(gridItem.getByTestId("wframe-header")).toHaveCount(1);
        const gridStyles = await stylesOf(gridItem.getByTestId("wframe-shell"));
        expect(gridStyles.backgroundColor).not.toBe(TRANSPARENT);

        await expect
            .poll(() => readFrameOverride(page, workspaceId, "core-chart"))
            .toEqual({
                hideHeader: true,
                transparentBackground: true,
            });
        await expect
            .poll(() => readFrameOverride(page, workspaceId, "core-grid"))
            .toBeUndefined();

        await page.evaluate(async () => {
            const response = await fetch("/api/me/widget-collapse", {
                method: "PUT",
                headers: { "content-type": "application/json" },
                body: JSON.stringify({ "core-chart": true }),
            });
            if (!response.ok) {
                throw new Error("Could not save collapse preferences.");
            }
        });

        await page.reload();
        await page.getByTestId("wsidebar-nav-typical-dashboard").click();
        await expect(
            page.locator('[data-test="core-chart-root"]:visible'),
        ).toHaveCount(1, { timeout: 20000 });
        await expect(chartShell).toHaveAttribute("data-headerless", "true");
        await expect(chartShell).not.toHaveAttribute("data-collapsed", "true");
        await expect(chartItem.getByTestId("wframe-header")).toHaveCount(0);
        await expect(
            chartItem.getByTestId("wframe-collapse-toggle"),
        ).toHaveCount(0);
        await expect(chartItem.getByTestId("wframe-content")).toBeVisible();
        await expect(gridItem.getByTestId("wframe-header")).toHaveCount(1);
        await expect
            .poll(async () =>
                page.evaluate(async () => {
                    const response = await fetch("/api/me/widget-collapse");
                    const payload = (await response.json()) as Record<
                        string,
                        boolean
                    >;
                    return payload["core-chart"] === true;
                }),
            )
            .toBe(true);

        await page.setViewportSize({ width: 800, height: 900 });
        const stackItem = page
            .locator(`${ACTIVE_GRID} [data-test="wsgrid-stack-item"]`)
            .filter({ has: page.getByTestId("core-chart-root") });
        await expect(stackItem).toBeVisible();
        await expect(stackItem.getByTestId("wframe-shell")).toHaveAttribute(
            "data-headerless",
            "true",
        );
        await expect(stackItem.getByTestId("wframe-header")).toHaveCount(0);
        await expect(stackItem.getByTestId("wframe-content")).toBeVisible();
        await workspacePage.expectNoHorizontalOverflow();
    });

    test("keeps a floating restore action when a maximized frame becomes headerless", async ({
        page,
        authorizePage,
        workspacePage,
    }) => {
        await workspacePage.openDashboardWorkspace(authorizePage);
        const gridster = page.locator(
            `${ACTIVE_GRID} [data-test="wsgrid-gridster"]`,
        );
        const chartItem = gridster
            .locator('[data-test="wsgrid-item"]')
            .filter({ has: page.getByTestId("core-chart-root") });
        await expect(chartItem).toHaveCount(1);
        await expect(chartItem).not.toHaveAttribute("data-maximized", "true");
        await chartItem
            .getByTestId("wframe-maximize")
            .locator("button")
            .click();
        await expect(chartItem).toHaveAttribute("data-maximized", "true");

        const dialog = await openWidgetEditor(page, chartItem);
        const hideHeaderSwitch = dialog.getByRole("switch", {
            name: "Hide header",
        });
        await hideHeaderSwitch.click();
        await expect(hideHeaderSwitch).toHaveAttribute("aria-checked", "true");
        await dialog.getByTestId("wgedit-save").locator("button").click();
        await expect(dialog).toBeHidden();

        await expect(chartItem).toHaveAttribute("data-maximized", "true");
        await expect(chartItem.getByTestId("wframe-header")).toHaveCount(0);
        const floatingRestore = chartItem.getByTestId("wframe-maximize");
        await expect(floatingRestore).toBeVisible();
        await expect(floatingRestore.locator("button")).toHaveAttribute(
            "aria-label",
            "Restore Core Chart",
        );
        await expect(chartItem.getByTestId("wframe-content")).toBeVisible();
        await floatingRestore.locator("button").click();
        await expect(chartItem).not.toHaveAttribute("data-maximized", "true");
        await expect(chartItem.getByTestId("wframe-maximize")).toHaveCount(0);
        await expect(chartItem.getByTestId("wframe-content")).toBeVisible();
    });

    test("applies transparent styling to the header divider and resets overrides", async ({
        page,
        authorizePage,
        workspacePage,
    }) => {
        await workspacePage.openMessagingWorkspace(authorizePage);
        const workspaceId = "app:core-dashboard:widget-showcase-interactions";
        const gridster = page.locator(
            `${ACTIVE_GRID} [data-test="wsgrid-gridster"]`,
        );
        const sendItem = gridster
            .locator('[data-test="wsgrid-item"]')
            .filter({ has: page.getByTestId("sendmsg-root") });
        await expect(sendItem).toHaveCount(1);

        const sendShell = sendItem.getByTestId("wframe-shell");
        await expect(sendItem.getByTestId("wframe-header")).toBeVisible();
        await expect(sendItem.getByTestId("wcontent-footer")).toBeVisible();

        const dialog = await openWidgetEditor(page, sendItem);
        const transparentSwitch = dialog.getByRole("switch", {
            name: "Transparent background",
        });
        await transparentSwitch.click();
        await dialog.getByTestId("wgedit-save").locator("button").click();
        await expect(dialog).toBeHidden();

        const header = sendItem.getByTestId("wframe-header");
        const footer = sendItem.getByTestId("wcontent-footer");
        await expect(header).toBeVisible();
        await expect(footer).toBeVisible();
        await expect
            .poll(async () => (await stylesOf(sendShell)).backgroundColor)
            .toBe(TRANSPARENT);
        await expect
            .poll(async () => (await stylesOf(sendShell)).boxShadow)
            .toBe("none");
        await expect
            .poll(async () => (await stylesOf(header)).backgroundColor)
            .toBe(TRANSPARENT);
        await expect
            .poll(async () => (await stylesOf(header)).borderBottomColor)
            .toBe(TRANSPARENT);
        await expect
            .poll(async () => (await stylesOf(footer)).borderTopColor)
            .not.toBe(TRANSPARENT);
        await expect
            .poll(() => readFrameOverride(page, workspaceId, "send-message"))
            .toEqual({ transparentBackground: true });

        const reopen = await openWidgetEditor(page, sendItem);
        const hideHeaderSwitch = reopen.getByRole("switch", {
            name: "Hide header",
        });
        const reopenTransparent = reopen.getByRole("switch", {
            name: "Transparent background",
        });
        await expect(hideHeaderSwitch).toHaveAttribute("aria-checked", "false");
        await expect(reopenTransparent).toHaveAttribute("aria-checked", "true");
        await hideHeaderSwitch.click();
        await reopen.getByTestId("wgedit-save").locator("button").click();
        await expect(reopen).toBeHidden();

        await expect(sendItem.getByTestId("wframe-header")).toHaveCount(0);
        await expect(sendItem.getByTestId("wcontent-footer")).toBeVisible();
        await expect(sendItem.getByTestId("wframe-content")).toBeVisible();
        await expect
            .poll(() => readFrameOverride(page, workspaceId, "send-message"))
            .toEqual({ hideHeader: true, transparentBackground: true });

        const resetDialog = await openWidgetEditor(page, sendItem);
        await expect(
            resetDialog.getByRole("switch", { name: "Hide header" }),
        ).toHaveAttribute("aria-checked", "true");
        await expect(
            resetDialog.getByRole("switch", { name: "Transparent background" }),
        ).toHaveAttribute("aria-checked", "true");
        await resetDialog
            .getByTestId("wgedit-frame-reset")
            .locator("button")
            .click();
        await expect(
            resetDialog.getByRole("switch", { name: "Hide header" }),
        ).toHaveAttribute("aria-checked", "false");
        await expect(
            resetDialog.getByRole("switch", { name: "Transparent background" }),
        ).toHaveAttribute("aria-checked", "false");
        await resetDialog.getByTestId("wgedit-save").locator("button").click();
        await expect(resetDialog).toBeHidden();

        await expect(sendItem.getByTestId("wframe-header")).toBeVisible();
        await expect(sendItem.getByTestId("wcontent-footer")).toBeVisible();
        await expect
            .poll(async () => (await stylesOf(sendShell)).backgroundColor)
            .not.toBe(TRANSPARENT);
        await expect
            .poll(
                async () =>
                    (await stylesOf(sendItem.getByTestId("wframe-header")))
                        .backgroundColor,
            )
            .not.toBe(TRANSPARENT);
        await expect
            .poll(() => readFrameOverride(page, workspaceId, "send-message"))
            .toBeUndefined();
    });
});
