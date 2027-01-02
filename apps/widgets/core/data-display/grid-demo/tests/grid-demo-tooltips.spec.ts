import { expect, test } from "@playwright/test";
import {
    collectDiagnostics,
    gridCell,
    openGridDemoPreview,
    openGridDemoServerMode,
} from "./grid-demo.helpers";

test.describe("grid demo tooltips", () => {
    test.describe.configure({ timeout: 120000 });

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
        await openGridDemoServerMode(page);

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
