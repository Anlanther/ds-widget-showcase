import { expect, test, type Page } from "@playwright/test";
import {
    collectDiagnostics,
    gridCell,
    gridDemoButton,
    gridDemoCombobox,
    gridDemoInput,
    openGridDemoPreview,
} from "./grid-demo.helpers";

async function scrollToActionColumns(page: Page): Promise<void> {
    const viewport = page.locator(".ag-body-horizontal-scroll-viewport");
    const actionHeader = page.locator('.ag-header-cell[col-id="quickEdit"]');
    await expect(async () => {
        await expect(viewport).toBeVisible({ timeout: 1000 });
        await viewport.evaluate((element: HTMLElement) => {
            element.scrollLeft = element.scrollWidth;
        });
        await expect(actionHeader).toBeVisible({ timeout: 1000 });
    }).toPass({ timeout: 15000 });
}

test.describe("grid demo stepper dialogs", () => {
    test.describe.configure({ timeout: 120000 });

    test("opens the quick edit dialog from its action column and saves changes", async ({
        page,
    }) => {
        const diagnostics = collectDiagnostics(page);
        await openGridDemoPreview(page);
        await scrollToActionColumns(page);

        await gridCell(page, 0, "quickEdit")
            .locator('[data-action-id="order-quick-edit"]')
            .click();

        const dialog = page.getByRole("dialog", {
            name: "Quick edit ORD-2026-1001",
        });
        await expect(dialog).toBeVisible();

        const quantity = gridDemoInput(page, "grid-demo-quick-quantity");
        await quantity.fill("0");
        await dialog.getByRole("button", { name: "Next" }).click();
        await expect(dialog).toContainText(
            "Quantity must be between 1 and 1,000,000.",
        );

        await quantity.fill("650");
        await dialog.getByRole("button", { name: "Next" }).click();
        await expect(
            gridDemoInput(page, "grid-demo-quick-limit-price"),
        ).toBeVisible();
        await dialog.getByRole("button", { name: "Next" }).click();
        await expect(dialog).toContainText("Review");

        await dialog.getByRole("button", { name: "Save order" }).click();
        await expect(page.getByTestId("grid-demo-edit-message")).toContainText(
            "Order updated.",
            { timeout: 10000 },
        );
        await expect(dialog).toHaveCount(0);
        await expect(gridCell(page, 0, "quantity")).toContainText("650", {
            timeout: 10000,
        });

        await expect.poll(() => diagnostics).toEqual([]);
    });

    test("ignores dialog action columns in edit mode and on cell padding", async ({
        page,
    }) => {
        const diagnostics = collectDiagnostics(page);
        await openGridDemoPreview(page);

        await gridDemoButton(page, "grid-demo-edit").click();
        await scrollToActionColumns(page);
        await gridCell(page, 0, "configure")
            .locator('[data-action-id="order-configure"]')
            .click();
        await expect(
            page.getByRole("dialog", { name: "Configure ORD-2026-1001" }),
        ).toHaveCount(0);
        await gridDemoButton(page, "grid-demo-cancel").click();
        await scrollToActionColumns(page);

        await gridCell(page, 0, "route").click({ position: { x: 5, y: 5 } });
        await expect(page.getByRole("dialog")).toHaveCount(0);

        await expect.poll(() => diagnostics).toEqual([]);
    });

    test("configures an order schedule and shows conditional fields", async ({
        page,
    }) => {
        const diagnostics = collectDiagnostics(page);
        await openGridDemoPreview(page);
        await scrollToActionColumns(page);

        await gridCell(page, 0, "configure")
            .locator('[data-action-id="order-configure"]')
            .click();

        const dialog = page.getByRole("dialog", {
            name: "Configure ORD-2026-1001",
        });
        await expect(dialog).toBeVisible({ timeout: 10000 });
        await expect(page.getByTestId("grid-demo-configure-mode")).toBeVisible({
            timeout: 15000,
        });

        await page
            .getByTestId("grid-demo-configure-mode")
            .locator("label.ds-radio", { hasText: "Scheduled" })
            .click();
        await expect(
            page.getByTestId("grid-demo-configure-start-date"),
        ).toBeVisible();
        await expect(
            page.getByTestId("grid-demo-configure-start-time"),
        ).toBeVisible();

        await dialog.getByRole("button", { name: "Next" }).click();
        await expect(
            page.getByTestId("grid-demo-configure-mode"),
        ).toBeVisible();

        await page
            .getByTestId("grid-demo-configure-start-date")
            .getByRole("combobox")
            .click();
        await page.getByRole("button", { name: "Today" }).click();
        await page
            .getByTestId("grid-demo-configure-start-time")
            .getByRole("combobox")
            .click();
        await page.getByRole("button", { name: "Now" }).click();
        await page.getByRole("button", { name: "Done" }).click();
        await dialog.getByRole("button", { name: "Next" }).click();

        await expect(
            page.getByTestId("grid-demo-configure-account"),
        ).toBeVisible();
        await page
            .getByTestId("grid-demo-configure-split")
            .getByRole("switch")
            .click();
        await expect(
            page.getByTestId("grid-demo-configure-tree"),
        ).toBeVisible();

        await expect.poll(() => diagnostics).toEqual([]);
    });

    test("routes an order through dependent account and venue loads", async ({
        page,
    }) => {
        const diagnostics = collectDiagnostics(page);
        await openGridDemoPreview(page);
        await scrollToActionColumns(page);

        await gridCell(page, 0, "route")
            .locator('[data-action-id="order-route"]')
            .click();

        const dialog = page.getByRole("dialog", {
            name: "Route ORD-2026-1001",
        });
        await expect(dialog).toBeVisible({ timeout: 10000 });
        await expect(page.getByTestId("grid-demo-routing-account")).toBeVisible(
            { timeout: 15000 },
        );

        await gridDemoCombobox(page, "grid-demo-routing-account").click();
        await page.getByRole("option", { name: /Trading Desk/ }).click();
        await dialog.getByRole("button", { name: "Next" }).click();

        await expect(page.getByTestId("grid-demo-routing-venue")).toBeVisible({
            timeout: 15000,
        });
        await expect(
            page.getByTestId("grid-demo-routing-venue").getByRole("combobox"),
        ).toBeVisible({ timeout: 15000 });

        await expect.poll(() => diagnostics).toEqual([]);
    });
});
