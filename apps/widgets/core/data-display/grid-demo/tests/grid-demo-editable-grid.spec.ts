import { expect, test } from "@playwright/test";
import {
    collectDiagnostics,
    gridCell,
    gridDemoButton,
    gridDemoCombobox,
    gridDemoInput,
    gridHeaderCell,
    gridRows,
    openGridDemoPreview,
} from "./grid-demo.helpers";

test.describe("grid demo editable grid", () => {
    test.describe.configure({ timeout: 120000 });

    test("paginates with the shared pagination labels", async ({ page }) => {
        const diagnostics = collectDiagnostics(page);
        await openGridDemoPreview(page);

        const pagingPanel = page.locator(".ag-paging-panel");
        await expect(pagingPanel).toContainText("1 - 5 of 8");
        await expect(gridRows(page)).toHaveCount(5);

        await expect.poll(() => diagnostics).toEqual([]);
    });

    test("toggles the symbol column header between Symbol and Ticker", async ({
        page,
    }) => {
        const diagnostics = collectDiagnostics(page);
        await openGridDemoPreview(page);

        const headerToggle = gridDemoButton(page, "grid-demo-toggle-header");
        const symbolHeader = gridHeaderCell(
            page,
            "instrumentSymbol",
        ).locator(".ag-header-cell-text");
        await expect(symbolHeader).toHaveText("Symbol");

        await headerToggle.click();
        await expect(symbolHeader).toHaveText("Ticker");
        await expect(headerToggle).toContainText('Use "Symbol" header');

        await headerToggle.click();
        await expect(symbolHeader).toHaveText("Symbol");

        await expect.poll(() => diagnostics).toEqual([]);
    });

    test("hides and restores the instrument column", async ({ page }) => {
        const diagnostics = collectDiagnostics(page);
        await openGridDemoPreview(page);

        const visibilityToggle = gridDemoButton(
            page,
            "grid-demo-toggle-visibility",
        );
        const instrumentHeaderText = page.locator(".ag-header-cell-text", {
            hasText: "Instrument",
        });
        const instrumentCell = gridCell(page, 0, "instrumentName");

        await visibilityToggle.click();
        await expect(instrumentHeaderText).toHaveCount(0);
        await expect(instrumentCell).toHaveCount(0);
        await expect(visibilityToggle).toContainText("Show instrument column");

        await visibilityToggle.click();
        await expect(instrumentHeaderText).toBeVisible();
        await expect(instrumentCell).toBeVisible();

        await expect.poll(() => diagnostics).toEqual([]);
    });

    test("activates edit mode and gates editable cells and headers", async ({
        page,
    }) => {
        const diagnostics = collectDiagnostics(page);
        await openGridDemoPreview(page);

        const cancelButton = gridDemoButton(page, "grid-demo-cancel");
        const sendButton = gridDemoButton(page, "grid-demo-send");
        const quantityCell = gridCell(page, 0, "quantity");
        const statusCell = gridCell(page, 0, "status");
        const referenceCell = gridCell(page, 0, "reference");
        const quantityHeader = gridHeaderCell(page, "quantity");

        await gridDemoButton(page, "grid-demo-edit").click();
        await expect(cancelButton).toBeVisible();
        await expect(sendButton).toBeVisible();
        await expect(sendButton).toBeDisabled();
        await expect(sendButton).toContainText("Send (0)");
        await expect(quantityCell).toHaveClass(/ds-grid-editable-cell/);
        await expect(statusCell).toHaveClass(/ds-grid-editable-cell/);
        await expect(referenceCell).not.toHaveClass(/ds-grid-editable-cell/);
        await expect(quantityHeader).toHaveClass(/ds-grid-editable-header/);

        await expect.poll(() => diagnostics).toEqual([]);
    });

    test("rejects bulk quantity and status values outside the allowed ranges", async ({
        page,
    }) => {
        const diagnostics = collectDiagnostics(page);
        await openGridDemoPreview(page);

        const bulkError = page.getByTestId("grid-demo-bulk-error");
        const bulkColumn = gridDemoCombobox(page, "grid-demo-bulk-column");
        const newValueInput = gridDemoInput(page, "grid-demo-new-value");
        const applyBulkButton = gridDemoButton(page, "grid-demo-apply-bulk");
        const sendButton = gridDemoButton(page, "grid-demo-send");

        await gridDemoButton(page, "grid-demo-edit").click();

        await bulkColumn.click();
        await page.getByRole("option", { name: "Quantity" }).click();
        await expect(newValueInput).toHaveValue("100");
        await newValueInput.fill("0");
        await applyBulkButton.click();
        await expect(bulkError).toContainText(
            "Quantity must be between 1 and 1,000,000.",
        );
        await expect(sendButton).toBeDisabled();

        await bulkColumn.click();
        await page.getByRole("option", { name: "Status" }).click();
        await expect(newValueInput).toHaveValue("filled");
        await newValueInput.fill("not-a-status");
        await applyBulkButton.click();
        await expect(bulkError).toContainText(
            "Status must be one of: open, partiallyFilled, filled, cancelled, rejected.",
        );

        await expect.poll(() => diagnostics).toEqual([]);
    });

    test("applies a bulk edit and saves the changes", async ({ page }) => {
        const diagnostics = collectDiagnostics(page);
        await openGridDemoPreview(page);

        const quantityCell = gridCell(page, 0, "quantity");
        await gridDemoButton(page, "grid-demo-edit").click();
        await gridDemoCombobox(page, "grid-demo-bulk-column").click();
        await page.getByRole("option", { name: "Quantity" }).click();
        await gridDemoInput(page, "grid-demo-new-value").fill("777");
        await gridDemoButton(page, "grid-demo-apply-bulk").click();

        const sendButton = gridDemoButton(page, "grid-demo-send");
        await expect(sendButton).toBeEnabled();
        await expect(sendButton).toContainText("Send (8)");

        await sendButton.click();
        await expect(
            page.getByTestId("grid-demo-edit-message"),
        ).toContainText("Changes saved.", { timeout: 10000 });
        await expect(page.getByTestId("grid-demo-send")).toHaveCount(0);
        await expect
            .poll(async () => quantityCell.innerText(), { timeout: 10000 })
            .toBe("777");

        await expect.poll(() => diagnostics).toEqual([]);
    });

    test("reverts pending bulk edits when the save fails", async ({
        page,
    }) => {
        const diagnostics = collectDiagnostics(page);
        await openGridDemoPreview(page);

        const quantityCell = gridCell(page, 0, "quantity");
        await gridDemoButton(page, "grid-demo-edit").click();
        await gridDemoCombobox(page, "grid-demo-bulk-column").click();
        await page.getByRole("option", { name: "Quantity" }).click();
        await gridDemoInput(page, "grid-demo-new-value").fill("777");
        await gridDemoButton(page, "grid-demo-apply-bulk").click();

        const sendButton = gridDemoButton(page, "grid-demo-send");
        await expect(sendButton).toContainText("Send (8)");
        const simulateFailure = page.getByTestId(
            "grid-demo-simulate-failure",
        );
        await simulateFailure.click();
        await expect(simulateFailure.getByRole("checkbox")).toBeChecked();
        await expect(quantityCell).toHaveText("777");

        await sendButton.click();
        await expect(
            page.getByTestId("grid-demo-save-error"),
        ).toContainText("Core demo service rejected the update.", {
            timeout: 10000,
        });
        await expect(sendButton).toBeDisabled();
        await expect(quantityCell).toHaveText("500");

        await expect.poll(() => diagnostics).toEqual([]);
    });

    test("shows an orders load error and recovers on retry", async ({
        page,
    }) => {
        const diagnostics = collectDiagnostics(page);
        await openGridDemoPreview(page);

        const simulateQueryFailure = page.getByTestId(
            "grid-demo-simulate-query-failure",
        );
        await simulateQueryFailure.click();
        await expect(
            simulateQueryFailure.getByRole("checkbox"),
        ).toBeChecked();
        await expect(
            page.getByTestId("grid-demo-orders-error"),
        ).toContainText("Core demo service rejected the query.", {
            timeout: 10000,
        });
        await expect(
            page.getByTestId("grid-demo-orders-retry"),
        ).toBeVisible();

        await simulateQueryFailure.click();
        await expect(
            simulateQueryFailure.getByRole("checkbox"),
        ).not.toBeChecked();
        await gridDemoButton(page, "grid-demo-orders-retry").click();
        await expect(
            page.getByTestId("grid-demo-orders-error"),
        ).toHaveCount(0, { timeout: 10000 });
        await expect(gridCell(page, 0, "quantity")).toHaveText("500");

        await expect.poll(() => diagnostics).toEqual([]);
    });

    test("blocks an invalid inline quantity edit and keeps the editor open", async ({
        page,
    }) => {
        const diagnostics = collectDiagnostics(page);
        await openGridDemoPreview(page);

        const quantityCell = gridCell(page, 0, "quantity");
        await gridDemoButton(page, "grid-demo-edit").click();
        await quantityCell.dblclick();

        const quantityEditor = page.locator(
            ".ag-cell-inline-editing input",
        );
        await expect(quantityEditor).toBeVisible();
        await quantityEditor.fill("0");
        await page.keyboard.press("Enter");
        await expect(gridDemoButton(page, "grid-demo-send")).toBeDisabled();
        await expect(quantityCell).toHaveClass(/ag-cell-editing-error/);
        await expect(quantityEditor).toHaveAttribute("aria-invalid", "true");

        await page.keyboard.press("Escape");
        await expect(quantityCell).toHaveText("500");

        await expect.poll(() => diagnostics).toEqual([]);
    });

    test("cancels pending inline edits and reverts the cell", async ({
        page,
    }) => {
        const diagnostics = collectDiagnostics(page);
        await openGridDemoPreview(page);

        const quantityCell = gridCell(page, 0, "quantity");
        await gridDemoButton(page, "grid-demo-edit").click();
        await quantityCell.dblclick();

        const quantityEditor = page.locator(
            ".ag-cell-inline-editing input",
        );
        await expect(quantityEditor).toBeVisible();
        await quantityEditor.fill("650");
        await page.keyboard.press("Enter");
        const sendButton = gridDemoButton(page, "grid-demo-send");
        await expect(sendButton).toBeEnabled();
        await expect(sendButton).toContainText("Send (1)");
        await expect(quantityCell).toHaveText("650");

        await gridDemoButton(page, "grid-demo-cancel").click();
        await expect(
            page.getByTestId("grid-demo-edit-message"),
        ).toContainText("Changes discarded.");
        await expect(quantityCell).toHaveText("500");
        await expect(quantityCell).not.toHaveClass(/ds-grid-editable-cell/);

        await expect.poll(() => diagnostics).toEqual([]);
    });

    test("offers every order status in the inline status editor", async ({
        page,
    }) => {
        const diagnostics = collectDiagnostics(page);
        await openGridDemoPreview(page);

        const statusCell = gridCell(page, 0, "status");
        await gridDemoButton(page, "grid-demo-edit").click();
        await statusCell.dblclick();

        const statusEditor = page.locator(
            ".ag-cell-inline-editing .ag-picker-field-wrapper",
        );
        await expect(statusEditor).toBeVisible();
        await statusEditor.click();
        const options = page.getByRole("option");
        await expect(options).toHaveCount(5);
        await expect(options).toHaveText([
            "open",
            "partiallyFilled",
            "filled",
            "cancelled",
            "rejected",
        ]);

        await page
            .getByRole("option", { name: "filled", exact: true })
            .click();
        await expect(gridDemoButton(page, "grid-demo-send")).toContainText(
            "Send (1)",
        );
        await expect(statusCell).toContainText("Filled");

        await expect.poll(() => diagnostics).toEqual([]);
    });
});
