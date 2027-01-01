import { expect, test } from "@playwright/test";
import {
    collectDiagnostics,
    gridCell,
    gridCells,
    gridHeaderCell,
    gridRows,
    openGridDemoPreview,
} from "./grid-demo.helpers";

test.describe("grid demo widget", () => {
    test.describe.configure({ timeout: 120000 });

    test.describe("editable grid", () => {
        test("paginates the editable grid with the shared pagination labels", async ({
            page,
        }) => {
            const diagnostics = collectDiagnostics(page);
            await openGridDemoPreview(page);

            const pagingPanel = page.locator(".ag-paging-panel");
            await expect(pagingPanel).toContainText("1 - 5 of 8");
            await expect(
                pagingPanel.locator(".ag-paging-page-number-current"),
            ).toHaveText("1");
            await expect(gridRows(page)).toHaveCount(5);

            await expect.poll(() => diagnostics).toEqual([]);
        });

        test("toggles the symbol column header between Symbol and Ticker", async ({
            page,
        }) => {
            const diagnostics = collectDiagnostics(page);
            await openGridDemoPreview(page);

            const headerToggle = page
                .getByTestId("grid-demo-toggle-header")
                .getByRole("button");
            const symbolHeader = gridHeaderCell(
                page,
                "instrumentSymbol",
            ).locator(".ag-header-cell-text");
            await expect(symbolHeader).toHaveText("Symbol");
            await expect(headerToggle).toContainText('Use "Ticker" header');

            await headerToggle.click();
            await expect(symbolHeader).toHaveText("Ticker");
            await expect(headerToggle).toContainText('Use "Symbol" header');

            await headerToggle.click();
            await expect(symbolHeader).toHaveText("Symbol");
            await expect(headerToggle).toContainText('Use "Ticker" header');

            await expect.poll(() => diagnostics).toEqual([]);
        });

        test("hides and restores the instrument column", async ({ page }) => {
            const diagnostics = collectDiagnostics(page);
            await openGridDemoPreview(page);

            const visibilityToggle = page
                .getByTestId("grid-demo-toggle-visibility")
                .getByRole("button");
            const instrumentHeaderText = page.locator(".ag-header-cell-text", {
                hasText: "Instrument",
            });
            const instrumentCell = gridCell(page, 0, "instrumentName");
            await expect(instrumentHeaderText).toBeVisible();
            await expect(instrumentCell).toBeVisible();
            await expect(visibilityToggle).toContainText(
                "Hide instrument column",
            );

            await visibilityToggle.click();
            await expect(instrumentHeaderText).toHaveCount(0);
            await expect(instrumentCell).toHaveCount(0);
            await expect(visibilityToggle).toContainText(
                "Show instrument column",
            );

            await visibilityToggle.click();
            await expect(instrumentHeaderText).toBeVisible();
            await expect(instrumentCell).toBeVisible();
            await expect(visibilityToggle).toContainText(
                "Hide instrument column",
            );

            await expect.poll(() => diagnostics).toEqual([]);
        });

        test("activates edit mode and gates editable cells and headers", async ({
            page,
        }) => {
            const diagnostics = collectDiagnostics(page);
            await openGridDemoPreview(page);

            const editButton = page
                .getByTestId("grid-demo-edit")
                .getByRole("button");
            const cancelButton = page
                .getByTestId("grid-demo-cancel")
                .getByRole("button");
            const sendButton = page
                .getByTestId("grid-demo-send")
                .getByRole("button");
            const quantityCell = gridCell(page, 0, "quantity");
            const statusCell = gridCell(page, 0, "status");
            const referenceCell = gridCell(page, 0, "reference");
            const quantityHeader = gridHeaderCell(page, "quantity");

            await expect(editButton).toBeVisible();
            await expect(sendButton).toHaveCount(0);
            await expect(quantityCell).not.toHaveClass(/ds-grid-editable-cell/);
            await expect(quantityHeader).not.toHaveClass(
                /ds-grid-editable-header/,
            );
            await quantityCell.dblclick();
            await expect(page.locator(".ag-cell-inline-editing")).toHaveCount(
                0,
            );

            await editButton.click();
            await expect(cancelButton).toBeVisible();
            await expect(sendButton).toBeVisible();
            await expect(sendButton).toBeDisabled();
            await expect(sendButton).toContainText("Send (0)");
            await expect(quantityCell).toHaveClass(/ds-grid-editable-cell/);
            await expect(statusCell).toHaveClass(/ds-grid-editable-cell/);
            await expect(referenceCell).not.toHaveClass(
                /ds-grid-editable-cell/,
            );
            await expect(quantityHeader).toHaveClass(/ds-grid-editable-header/);

            await expect.poll(() => diagnostics).toEqual([]);
        });

        test("rejects bulk quantity and status values outside the allowed ranges", async ({
            page,
        }) => {
            const diagnostics = collectDiagnostics(page);
            await openGridDemoPreview(page);

            const bulkError = page.getByTestId("grid-demo-bulk-error");
            const bulkColumn = page
                .getByTestId("grid-demo-bulk-column")
                .getByRole("combobox");
            const newValueInput = page
                .getByTestId("grid-demo-new-value")
                .locator("input");
            const applyBulkButton = page
                .getByTestId("grid-demo-apply-bulk")
                .getByRole("button");
            const sendButton = page
                .getByTestId("grid-demo-send")
                .getByRole("button");

            await page
                .getByTestId("grid-demo-edit")
                .getByRole("button")
                .click();
            await expect(sendButton).toBeDisabled();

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
            await expect(sendButton).toBeDisabled();

            await expect.poll(() => diagnostics).toEqual([]);
        });

        test("applies a bulk edit and saves the changes", async ({ page }) => {
            const diagnostics = collectDiagnostics(page);
            await openGridDemoPreview(page);

            const quantityCell = gridCell(page, 0, "quantity");
            await expect(quantityCell).toHaveText("500");

            await page
                .getByTestId("grid-demo-edit")
                .getByRole("button")
                .click();
            await page
                .getByTestId("grid-demo-bulk-column")
                .getByRole("combobox")
                .click();
            await page.getByRole("option", { name: "Quantity" }).click();
            await page
                .getByTestId("grid-demo-new-value")
                .locator("input")
                .fill("777");
            await page
                .getByTestId("grid-demo-apply-bulk")
                .getByRole("button")
                .click();

            const sendButton = page
                .getByTestId("grid-demo-send")
                .getByRole("button");
            await expect(sendButton).toBeEnabled();
            await expect(sendButton).toContainText("Send (8)");

            await sendButton.click();
            await expect(
                page.getByTestId("grid-demo-edit-message"),
            ).toContainText("Changes saved.", { timeout: 10000 });
            await expect(page.getByTestId("grid-demo-edit")).toBeVisible();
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
            await expect(quantityCell).toHaveText("500");

            await page
                .getByTestId("grid-demo-edit")
                .getByRole("button")
                .click();
            await page
                .getByTestId("grid-demo-bulk-column")
                .getByRole("combobox")
                .click();
            await page.getByRole("option", { name: "Quantity" }).click();
            await page
                .getByTestId("grid-demo-new-value")
                .locator("input")
                .fill("777");
            await page
                .getByTestId("grid-demo-apply-bulk")
                .getByRole("button")
                .click();

            const sendButton = page
                .getByTestId("grid-demo-send")
                .getByRole("button");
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
            await expect(gridCell(page, 0, "quantity")).toHaveText("500");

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
            await page
                .getByTestId("grid-demo-orders-retry")
                .getByRole("button")
                .click();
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
            await expect(quantityCell).toHaveText("500");
            await page
                .getByTestId("grid-demo-edit")
                .getByRole("button")
                .click();
            await quantityCell.dblclick();

            const quantityEditor = page.locator(
                ".ag-cell-inline-editing input",
            );
            await expect(quantityEditor).toBeVisible();
            await quantityEditor.fill("0");
            await page.keyboard.press("Enter");
            await expect(
                page.getByTestId("grid-demo-send").getByRole("button"),
            ).toBeDisabled();
            await expect(quantityCell).toHaveClass(/ag-cell-editing-error/);
            await expect(quantityEditor).toHaveAttribute(
                "aria-invalid",
                "true",
            );

            await page.keyboard.press("Escape");
            await expect(quantityCell).toHaveText("500");
            await expect(
                page.getByTestId("grid-demo-edit-message"),
            ).toHaveCount(0);

            await expect.poll(() => diagnostics).toEqual([]);
        });

        test("cancels pending inline edits and reverts the cell", async ({
            page,
        }) => {
            const diagnostics = collectDiagnostics(page);
            await openGridDemoPreview(page);

            const quantityCell = gridCell(page, 0, "quantity");
            await expect(quantityCell).toHaveText("500");
            await page
                .getByTestId("grid-demo-edit")
                .getByRole("button")
                .click();
            await quantityCell.dblclick();

            const quantityEditor = page.locator(
                ".ag-cell-inline-editing input",
            );
            await expect(quantityEditor).toBeVisible();
            await quantityEditor.fill("650");
            await page.keyboard.press("Enter");
            const sendButton = page
                .getByTestId("grid-demo-send")
                .getByRole("button");
            await expect(sendButton).toBeEnabled();
            await expect(sendButton).toContainText("Send (1)");
            await expect(quantityCell).toHaveText("650");

            await page
                .getByTestId("grid-demo-cancel")
                .getByRole("button")
                .click();
            await expect(
                page.getByTestId("grid-demo-edit-message"),
            ).toContainText("Changes discarded.");
            await expect(page.getByTestId("grid-demo-edit")).toBeVisible();
            await expect(page.getByTestId("grid-demo-send")).toHaveCount(0);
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
            await expect(statusCell).toContainText("Open");
            await page
                .getByTestId("grid-demo-edit")
                .getByRole("button")
                .click();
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
            await expect(
                page.getByTestId("grid-demo-send").getByRole("button"),
            ).toContainText("Send (1)");
            await expect(statusCell).toContainText("Filled");

            await expect.poll(() => diagnostics).toEqual([]);
        });
    });

    test.describe("server-paged grid", () => {
        test("pages through the full dataset", async ({ page }) => {
            const diagnostics = collectDiagnostics(page);
            await openGridDemoPreview(page);

            await page.getByTestId("grid-demo-mode-server").click();
            const paginator = page
                .getByTestId("grid-demo-paginator")
                .getByRole("navigation", { name: "Pagination" });
            await expect(paginator).toBeVisible();
            await expect(paginator).toContainText("1 - 5 of 8");
            await expect(gridRows(page)).toHaveCount(5);
            await expect(gridCells(page, "reference").first()).toContainText(
                "ORD-2026-1001",
            );
            await expect(page.locator(".ag-paging-panel")).toBeHidden();

            await paginator.getByRole("button", { name: "Page 2" }).click();
            await expect(paginator).toContainText("6 - 8 of 8");
            await expect(gridRows(page)).toHaveCount(3);
            await expect(gridCells(page, "reference").first()).toContainText(
                "ORD-2026-1006",
            );

            await paginator.getByRole("button", { name: "Page 1" }).click();
            await expect(paginator).toContainText("1 - 5 of 8");
            await expect(gridCells(page, "reference").first()).toContainText(
                "ORD-2026-1001",
            );

            await expect.poll(() => diagnostics).toEqual([]);
        });

        test("sorts across the full dataset", async ({ page }) => {
            const diagnostics = collectDiagnostics(page);
            await openGridDemoPreview(page);

            await page.getByTestId("grid-demo-mode-server").click();
            const paginator = page
                .getByTestId("grid-demo-paginator")
                .getByRole("navigation", { name: "Pagination" });
            await expect(paginator).toContainText("1 - 5 of 8");

            const referenceHeader = gridHeaderCell(page, "reference");
            await referenceHeader.locator(".ag-header-cell-label").click();
            await expect(referenceHeader).toHaveAttribute(
                "aria-sort",
                "ascending",
            );
            await expect(gridCells(page, "reference").first()).toContainText(
                "ORD-2026-1001",
            );

            await referenceHeader.locator(".ag-header-cell-label").click();
            await expect(referenceHeader).toHaveAttribute(
                "aria-sort",
                "descending",
            );
            await expect
                .poll(
                    async () => gridCells(page, "reference").allInnerTexts(),
                    { timeout: 10000 },
                )
                .toEqual([
                    "ORD-2026-1008",
                    "ORD-2026-1007",
                    "ORD-2026-1006",
                    "ORD-2026-1005",
                    "ORD-2026-1004",
                ]);

            await expect.poll(() => diagnostics).toEqual([]);
        });

        test("filters rows and clears the filter", async ({ page }) => {
            const diagnostics = collectDiagnostics(page);
            await openGridDemoPreview(page);

            await page.getByTestId("grid-demo-mode-server").click();
            const paginator = page
                .getByTestId("grid-demo-paginator")
                .getByRole("navigation", { name: "Pagination" });
            await expect(paginator).toContainText("1 - 5 of 8");

            const referenceHeader = gridHeaderCell(page, "reference");
            await referenceHeader
                .locator(".ag-header-cell-filter-button")
                .click();
            const filterInput = page.locator(".ag-filter input").first();
            await expect(filterInput).toBeVisible();
            await filterInput.fill("1008");
            await filterInput.press("Enter");
            await expect(paginator).toContainText("1 - 1 of 1", {
                timeout: 10000,
            });
            await expect(gridRows(page)).toHaveCount(1);
            await expect(gridCells(page, "reference").first()).toContainText(
                "ORD-2026-1008",
            );

            await filterInput.fill("");
            await filterInput.press("Enter");
            await page.keyboard.press("Escape");
            await expect(paginator).toContainText("1 - 5 of 8", {
                timeout: 10000,
            });
            await expect(gridRows(page)).toHaveCount(5);

            await expect.poll(() => diagnostics).toEqual([]);
        });

        test("shows a server query error and recovers on retry", async ({
            page,
        }) => {
            const diagnostics = collectDiagnostics(page);
            await openGridDemoPreview(page);

            await page.getByTestId("grid-demo-mode-server").click();
            const paginator = page
                .getByTestId("grid-demo-paginator")
                .getByRole("navigation", { name: "Pagination" });
            await expect(paginator).toContainText("1 - 5 of 8");

            const simulateQueryFailure = page.getByTestId(
                "grid-demo-simulate-query-failure",
            );
            await simulateQueryFailure.click();
            await expect(
                simulateQueryFailure.getByRole("checkbox"),
            ).toBeChecked();
            await expect(
                page.getByTestId("grid-demo-server-error"),
            ).toContainText("Core demo service rejected the query.", {
                timeout: 10000,
            });
            await expect(
                page.getByTestId("grid-demo-server-retry"),
            ).toBeVisible();

            await simulateQueryFailure.click();
            await expect(
                simulateQueryFailure.getByRole("checkbox"),
            ).not.toBeChecked();
            await page
                .getByTestId("grid-demo-server-retry")
                .getByRole("button")
                .click();
            await expect(
                page.getByTestId("grid-demo-server-error"),
            ).toHaveCount(0, { timeout: 10000 });
            await expect(paginator).toContainText("1 - 5 of 8", {
                timeout: 10000,
            });
            await expect(gridRows(page)).toHaveCount(5);
            await expect(gridCells(page, "reference").first()).toContainText(
                "ORD-2026-1001",
            );

            await expect.poll(() => diagnostics).toEqual([]);
        });

        test("changes the page size", async ({ page }) => {
            const diagnostics = collectDiagnostics(page);
            await openGridDemoPreview(page);

            await page.getByTestId("grid-demo-mode-server").click();
            const paginator = page
                .getByTestId("grid-demo-paginator")
                .getByRole("navigation", { name: "Pagination" });
            await expect(paginator).toContainText("1 - 5 of 8");
            await expect(gridRows(page)).toHaveCount(5);

            const pageSizeSelect = paginator.getByRole("combobox", {
                name: "Items per page",
            });
            await pageSizeSelect.selectOption("10");
            await expect(paginator).toContainText("1 - 8 of 8", {
                timeout: 10000,
            });
            await expect(gridRows(page)).toHaveCount(8);

            await expect.poll(() => diagnostics).toEqual([]);
        });
    });

    test.describe("tooltips", () => {
        test("renders plain and structured tooltips on editable grid cells", async ({
            page,
        }) => {
            const diagnostics = collectDiagnostics(page);
            await openGridDemoPreview(page);

            const tooltip = page.getByTestId("wgrid-tooltip");
            await gridCell(page, 0, "instrumentName").hover();
            await expect(tooltip).toBeVisible();
            await expect(tooltip).toContainText("Acme Corporation");

            const styles = await tooltip.evaluate((element) => {
                const style = getComputedStyle(element);
                return {
                    backgroundColor: style.backgroundColor,
                    paddingTop: style.paddingTop,
                    borderTopWidth: style.borderTopWidth,
                    boxShadow: style.boxShadow,
                };
            });
            expect(styles.backgroundColor).not.toBe("rgba(0, 0, 0, 0)");
            expect(styles.paddingTop).not.toBe("0px");
            expect(styles.borderTopWidth).not.toBe("0px");
            expect(styles.boxShadow).not.toBe("none");

            await page.mouse.move(0, 0);
            await expect(page.locator("wk-grid-tooltip")).toHaveCount(0, {
                timeout: 5000,
            });

            await gridCell(page, 0, "reference").hover();
            await expect(tooltip).toBeVisible();
            await expect(tooltip.locator(".wk-grid-tooltip__title")).toHaveText(
                "ORD-2026-1001",
            );
            await expect(
                tooltip.locator(".wk-grid-tooltip__description"),
            ).toHaveText("Acme Corporation");
            await expect(tooltip).toContainText("Symbol");
            await expect(tooltip).toContainText("ACME");
            await expect(
                tooltip.locator("ds-badge").filter({ hasText: "Buy" }),
            ).toBeVisible();
            await expect(
                tooltip.locator("ds-badge").filter({ hasText: "Open" }),
            ).toBeVisible();

            await expect.poll(() => diagnostics).toEqual([]);
        });

        test("renders structured tooltips on server-paged grid cells", async ({
            page,
        }) => {
            const diagnostics = collectDiagnostics(page);
            await openGridDemoPreview(page);

            await page.getByTestId("grid-demo-mode-server").click();
            const paginator = page
                .getByTestId("grid-demo-paginator")
                .getByRole("navigation", { name: "Pagination" });
            await expect(paginator).toContainText("1 - 5 of 8");

            const tooltip = page.getByTestId("wgrid-tooltip");
            await gridCell(page, 0, "reference").hover();
            await expect(tooltip).toBeVisible();
            await expect(tooltip.locator(".wk-grid-tooltip__title")).toHaveText(
                "ORD-2026-1001",
            );
            await expect(tooltip).toContainText("ACME");

            await expect.poll(() => diagnostics).toEqual([]);
        });
    });
});
