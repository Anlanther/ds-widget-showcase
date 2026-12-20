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

    test("edits cells with validation, bulk save, and failure revert", async ({
        page,
    }) => {
        const diagnostics = collectDiagnostics(page);
        await page.goto(CORE_GRID_URL);
        await expect(
            page.getByRole("heading", { name: "Core Grid Widget" }).first(),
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

        const saveButton = page.getByRole("button", { name: /Save \(/ });
        await expect(saveButton).toBeDisabled();
        await expect(saveButton).toContainText("Save (0)");

        await page.getByRole("combobox", { name: "Bulk column" }).click();
        await page.getByRole("option", { name: "Quantity" }).click();
        await page.getByLabel("New value").fill("0");
        await page
            .getByRole("button", { name: "Apply to loaded rows" })
            .click();
        await expect(
            page.getByText("Quantity must be between 1 and 1,000,000."),
        ).toBeVisible();
        await expect(saveButton).toBeDisabled();

        await page.getByLabel("New value").fill("777");
        await page
            .getByRole("button", { name: "Apply to loaded rows" })
            .click();
        await expect(saveButton).toBeEnabled();
        await expect(saveButton).toContainText("Save (8)");

        await page.getByText("Simulate save failure").click();
        await saveButton.click();
        await expect(
            page.getByText("Order service rejected the update."),
        ).toBeVisible({ timeout: 10000 });
        await expect(saveButton).toBeDisabled();
        await expect(
            page.locator('.ag-row[row-index="0"] [col-id="quantity"]'),
        ).toHaveText("500");

        await page.getByText("Simulate save failure").click();
        await page
            .getByRole("button", { name: "Apply to loaded rows" })
            .click();
        await saveButton.click();
        await expect(page.getByText("Changes saved.")).toBeVisible({
            timeout: 10000,
        });
        await expect(saveButton).toBeDisabled();
        await expect
            .poll(
                async () =>
                    page
                        .locator('.ag-row[row-index="0"] [col-id="quantity"]')
                        .innerText(),
                { timeout: 10000 },
            )
            .toBe("777");

        const statusCell = page.locator(
            '.ag-row[row-index="0"] [col-id="status"]',
        );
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
        await expect(saveButton).toContainText("Save (1)");
        await page.getByRole("button", { name: "Revert" }).click();
        await expect(saveButton).toBeDisabled();
        await expect(statusCell).toContainText("Open");

        const quantityCell = page.locator(
            '.ag-row[row-index="0"] [col-id="quantity"]',
        );
        await quantityCell.dblclick();
        const quantityEditor = page.locator(".ag-cell-inline-editing input");
        await expect(quantityEditor).toBeVisible();
        await quantityEditor.fill("0");
        await page.keyboard.press("Enter");
        await expect(saveButton).toBeDisabled();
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
        await page.getByRole("button", { name: "Server-paged grid" }).click();
        const paginator = page.getByRole("navigation", { name: "Pagination" });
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
});
