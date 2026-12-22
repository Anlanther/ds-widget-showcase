import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";

const CORE_GRID_URL = "http://localhost:4300/widgets/widgets_core_grid/";

function collectDiagnostics(page: Page): string[] {
    const diagnostics: string[] = [];
    page.on("console", (message) => {
        if (message.type() !== "error" && message.type() !== "warning") {
            return;
        }
        diagnostics.push(`${message.type()}: ${message.text()}`);
    });
    page.on("pageerror", (error) => {
        diagnostics.push(`pageerror: ${error.message}`);
    });
    return diagnostics;
}

test.describe("core grid widget", () => {
    test.describe.configure({ timeout: 120000 });

    test("edits cells in edit mode with validation, bulk send, and failure revert", async ({
        page,
    }) => {
        const diagnostics = collectDiagnostics(page);
        await page.goto(CORE_GRID_URL);
        await expect(
            page
                .getByTestId("core-grid-root")
                .getByRole("heading", { name: "Core Grid Widget" })
                .first(),
        ).toBeVisible();
        await expect(page.locator(".ag-row").first()).toBeVisible({
            timeout: 15000,
        });
        await expect(page.locator(".ag-paging-panel")).toContainText(
            "1 - 5 of 8",
        );
        await expect(
            page.locator(".ag-paging-panel .ag-paging-page-number-current"),
        ).toHaveText("1");

        const editButton = page.getByTestId("core-grid-edit").locator("button");
        const cancelButton = page
            .getByTestId("core-grid-cancel")
            .locator("button");
        const sendButton = page.getByTestId("core-grid-send").locator("button");
        const quantityCell = page.locator(
            '.ag-row[row-index="0"] [col-id="quantity"]',
        );
        const statusCell = page.locator(
            '.ag-row[row-index="0"] [col-id="status"]',
        );
        const referenceCell = page.locator(
            '.ag-row[row-index="0"] [col-id="reference"]',
        );

        await expect(editButton).toBeVisible();
        await expect(sendButton).toHaveCount(0);
        await expect(quantityCell).not.toHaveClass(/ds-grid-editable-cell/);
        await quantityCell.dblclick();
        await expect(page.locator(".ag-cell-inline-editing")).toHaveCount(0);

        await editButton.click();
        await expect(cancelButton).toBeVisible();
        await expect(sendButton).toBeVisible();
        await expect(sendButton).toBeDisabled();
        await expect(sendButton).toContainText("Send (0)");
        await expect(quantityCell).toHaveClass(/ds-grid-editable-cell/);
        await expect(statusCell).toHaveClass(/ds-grid-editable-cell/);
        await expect(referenceCell).not.toHaveClass(/ds-grid-editable-cell/);

        await page
            .getByTestId("core-grid-bulk-column")
            .getByRole("combobox")
            .click();
        await page.getByRole("option", { name: "Quantity" }).click();
        await page
            .getByTestId("core-grid-new-value")
            .locator("input")
            .fill("0");
        await page
            .getByTestId("core-grid-apply-bulk")
            .locator("button")
            .click();
        await expect(
            page.getByText("Quantity must be between 1 and 1,000,000."),
        ).toBeVisible();
        await expect(sendButton).toBeDisabled();

        await page
            .getByTestId("core-grid-new-value")
            .locator("input")
            .fill("777");
        await page
            .getByTestId("core-grid-apply-bulk")
            .locator("button")
            .click();
        await expect(sendButton).toBeEnabled();
        await expect(sendButton).toContainText("Send (8)");

        await page.getByTestId("core-grid-simulate-failure").click();
        await sendButton.click();
        await expect(
            page.getByText("Order service rejected the update."),
        ).toBeVisible({ timeout: 10000 });
        await expect(sendButton).toBeDisabled();
        await expect(quantityCell).toHaveText("500");

        await page.getByTestId("core-grid-simulate-failure").click();
        await page
            .getByTestId("core-grid-apply-bulk")
            .locator("button")
            .click();
        await sendButton.click();
        await expect(page.getByText("Changes saved.")).toBeVisible({
            timeout: 10000,
        });
        await expect(sendButton).toHaveCount(0);
        await expect(editButton).toBeVisible();
        await expect
            .poll(async () => quantityCell.innerText(), { timeout: 10000 })
            .toBe("777");

        await editButton.click();
        await statusCell.dblclick();
        const statusEditor = page.locator(
            ".ag-cell-inline-editing .ag-picker-field-wrapper",
        );
        await expect(statusEditor).toBeVisible();
        await statusEditor.click();
        const options = page.getByRole("option");
        await expect(options).toHaveCount(5);
        expect(await options.allInnerTexts()).toEqual([
            "open",
            "partiallyFilled",
            "filled",
            "cancelled",
            "rejected",
        ]);
        await page.getByRole("option", { name: "filled", exact: true }).click();
        await expect(sendButton).toContainText("Send (1)");
        await cancelButton.click();
        await expect(sendButton).toHaveCount(0);
        await expect(editButton).toBeVisible();
        await expect(statusCell).toContainText("Open");
        await expect(statusCell).not.toHaveClass(/ds-grid-editable-cell/);

        await editButton.click();
        await quantityCell.dblclick();
        const quantityEditor = page.locator(".ag-cell-inline-editing input");
        await expect(quantityEditor).toBeVisible();
        await quantityEditor.fill("0");
        await page.keyboard.press("Enter");
        await expect(sendButton).toBeDisabled();
        await expect(quantityCell).toHaveClass(/ag-cell-editing-error/);
        await expect(quantityEditor).toHaveAttribute("aria-invalid", "true");
        await page.keyboard.press("Escape");
        await expect(quantityCell).toHaveText("777");

        await expect.poll(() => diagnostics).toEqual([]);
    });

    test("server-paged grid sorts, filters, and paginates the full dataset", async ({
        page,
    }) => {
        const diagnostics = collectDiagnostics(page);
        await page.goto(CORE_GRID_URL);
        await expect(page.locator(".ag-row").first()).toBeVisible({
            timeout: 15000,
        });
        await page
            .getByTestId("core-grid-mode-server")
            .locator("button")
            .click();
        const paginator = page
            .getByTestId("core-grid-paginator")
            .getByRole("navigation", { name: "Pagination" });
        await expect(paginator).toBeVisible();
        await expect(paginator).toContainText("1 - 5 of 8");
        await expect(page.locator(".ag-row")).toHaveCount(5);
        await expect(
            page.locator('.ag-row .ag-cell[col-id="reference"]').first(),
        ).toContainText("ORD-2026-1001");
        await expect(page.locator(".ag-paging-panel")).toBeHidden();

        await paginator.getByRole("button", { name: "Page 2" }).click();
        await expect(paginator).toContainText("6 - 8 of 8");
        await expect(page.locator(".ag-row")).toHaveCount(3);
        await expect(
            page.locator('.ag-row .ag-cell[col-id="reference"]').first(),
        ).toContainText("ORD-2026-1006");

        await paginator.getByRole("button", { name: "Page 1" }).click();
        await expect(paginator).toContainText("1 - 5 of 8");
        const referenceHeader = page.locator(
            '.ag-header-cell[col-id="reference"]',
        );
        await referenceHeader.locator(".ag-header-cell-label").click();
        await expect(
            page.locator('.ag-row .ag-cell[col-id="reference"]').first(),
        ).toContainText("ORD-2026-1001");
        await referenceHeader.locator(".ag-header-cell-label").click();
        await expect
            .poll(
                async () =>
                    page
                        .locator('.ag-row .ag-cell[col-id="reference"]')
                        .allInnerTexts(),
                { timeout: 10000 },
            )
            .toEqual([
                "ORD-2026-1008",
                "ORD-2026-1007",
                "ORD-2026-1006",
                "ORD-2026-1005",
                "ORD-2026-1004",
            ]);

        await referenceHeader.locator(".ag-header-cell-filter-button").click();
        const filterInput = page.locator(".ag-filter input").first();
        await expect(filterInput).toBeVisible();
        await filterInput.fill("1008");
        await filterInput.press("Enter");
        await expect(paginator).toContainText("1 - 1 of 1", {
            timeout: 10000,
        });
        await expect(page.locator(".ag-row")).toHaveCount(1);
        await expect(
            page.locator('.ag-row .ag-cell[col-id="reference"]').first(),
        ).toContainText("ORD-2026-1008");

        await filterInput.fill("");
        await filterInput.press("Enter");
        await page.keyboard.press("Escape");
        await expect(paginator).toContainText("1 - 5 of 8", {
            timeout: 10000,
        });

        const pageSizeSelect = paginator.locator(
            'select[aria-label="Items per page"]',
        );
        await pageSizeSelect.selectOption("10");
        await expect(paginator).toContainText("1 - 8 of 8", {
            timeout: 10000,
        });
        await expect(page.locator(".ag-row")).toHaveCount(8);

        await expect.poll(() => diagnostics).toEqual([]);
    });

    test("renders readable text and structured tooltips on grid cells", async ({
        page,
    }) => {
        const diagnostics = collectDiagnostics(page);
        await page.goto(CORE_GRID_URL);
        await expect(page.locator(".ag-row").first()).toBeVisible({
            timeout: 15000,
        });

        const tooltip = page.getByTestId("wgrid-tooltip");
        const instrumentCell = page.locator(
            '.ag-row[row-index="0"] [col-id="instrumentName"]',
        );
        await instrumentCell.hover();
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

        const referenceCell = page.locator(
            '.ag-row[row-index="0"] [col-id="reference"]',
        );
        await referenceCell.hover();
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

        await page.mouse.move(0, 0);
        await expect(page.locator("wk-grid-tooltip")).toHaveCount(0, {
            timeout: 5000,
        });

        await page
            .getByTestId("core-grid-mode-server")
            .locator("button")
            .click();
        await expect(page.locator(".ag-row").first()).toBeVisible({
            timeout: 15000,
        });
        await page
            .locator('.ag-row[row-index="0"] [col-id="reference"]')
            .hover();
        await expect(tooltip).toBeVisible();
        await expect(tooltip.locator(".wk-grid-tooltip__title")).toHaveText(
            "ORD-2026-1001",
        );
        await expect(tooltip).toContainText("ACME");

        await expect.poll(() => diagnostics).toEqual([]);
    });
});
