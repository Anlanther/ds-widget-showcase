import { expect, test } from "@playwright/test";
import {
    collectDiagnostics,
    gridCells,
    gridDemoButton,
    gridHeaderCell,
    gridRows,
    openGridDemoServerMode,
} from "./grid-demo.helpers";

test.describe("grid demo server-paged grid", () => {
    test.describe.configure({ timeout: 120000 });

    test("pages through the full dataset", async ({ page }) => {
        const diagnostics = collectDiagnostics(page);
        const paginator = await openGridDemoServerMode(page);

        await expect(gridRows(page)).toHaveCount(5);
        await expect(gridCells(page, "reference").first()).toContainText(
            "ORD-2026-1001",
        );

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
        await openGridDemoServerMode(page);

        const referenceHeader = gridHeaderCell(page, "reference");
        await referenceHeader.locator(".ag-header-cell-label").click();
        await expect(referenceHeader).toHaveAttribute("aria-sort", "ascending");
        await expect(gridCells(page, "reference").first()).toContainText(
            "ORD-2026-1001",
        );

        await referenceHeader.locator(".ag-header-cell-label").click();
        await expect(referenceHeader).toHaveAttribute(
            "aria-sort",
            "descending",
        );
        await expect
            .poll(async () => gridCells(page, "reference").allInnerTexts(), {
                timeout: 10000,
            })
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
        const paginator = await openGridDemoServerMode(page);

        const referenceHeader = gridHeaderCell(page, "reference");
        await referenceHeader.locator(".ag-header-cell-filter-button").click();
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
        const paginator = await openGridDemoServerMode(page);

        const simulateQueryFailure = page.getByTestId(
            "grid-demo-simulate-query-failure",
        );
        await simulateQueryFailure.click();
        await expect(simulateQueryFailure.getByRole("checkbox")).toBeChecked();
        await expect(page.getByTestId("grid-demo-server-error")).toContainText(
            "Core demo service rejected the query.",
            {
                timeout: 10000,
            },
        );
        await expect(page.getByTestId("grid-demo-server-retry")).toBeVisible();

        await simulateQueryFailure.click();
        await expect(
            simulateQueryFailure.getByRole("checkbox"),
        ).not.toBeChecked();
        await gridDemoButton(page, "grid-demo-server-retry").click();
        await expect(page.getByTestId("grid-demo-server-error")).toHaveCount(
            0,
            { timeout: 10000 },
        );
        await expect(paginator).toContainText("1 - 5 of 8", {
            timeout: 10000,
        });
        await expect(gridCells(page, "reference").first()).toContainText(
            "ORD-2026-1001",
        );

        await expect.poll(() => diagnostics).toEqual([]);
    });

    test("changes the page size", async ({ page }) => {
        const diagnostics = collectDiagnostics(page);
        const paginator = await openGridDemoServerMode(page);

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
