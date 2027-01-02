import { expect, test } from "@playwright/test";
import {
    collectPageDiagnostics,
    openWidgetPreview,
} from "@testing-utils/testing-utils";

test.describe("core filter widget", () => {
    test.describe.configure({ timeout: 120000 });

    test("builds, edits, removes, and clears filters", async ({ page }) => {
        const diagnostics = collectPageDiagnostics(page);
        const addFilter = page.getByTestId("cfilter-add").getByRole("combobox");
        const broadcastButton = page
            .getByTestId("cfilter-broadcast")
            .locator("button");

        await openWidgetPreview(page, {
            container: "widgets_core_filter",
            rootTestId: "cfilter-root",
            ready: page.getByTestId("cfilter-empty"),
        });
        await expect(page.getByTestId("cfilter-root")).toBeVisible();
        await expect(page.getByTestId("cfilter-empty")).toBeVisible();
        await expect(broadcastButton).toBeDisabled();

        await addFilter.click();
        await page.getByRole("option", { name: "Country" }).click();
        await expect(page.getByTestId("cfilter-country-loading")).toBeVisible();
        await expect(page.getByTestId("cfilter-country")).toBeVisible();
        const countryTrigger = page
            .getByTestId("cfilter-panel-country")
            .getByRole("button", { name: "Country", exact: true });
        await expect(countryTrigger).toHaveAttribute("aria-expanded", "true");
        await page.getByTestId("cfilter-country").getByRole("combobox").click();
        await page.getByRole("option", { name: "Canada" }).click();
        await page.getByRole("option", { name: "France" }).click();
        await page.keyboard.press("Escape");
        await expect(
            page.getByTestId("cfilter-country").getByRole("combobox"),
        ).toContainText("Canada, France");

        await addFilter.click();
        await expect(page.getByRole("option", { name: "Country" })).toHaveCount(
            0,
        );
        await page.getByRole("option", { name: "Company" }).click();
        await page
            .getByTestId("cfilter-panel-company")
            .getByRole("button", { name: "Company", exact: true })
            .click();
        const companyInput = page
            .getByTestId("cfilter-company-input")
            .locator("input");
        await companyInput.fill("App");
        await page.getByRole("option", { name: "Apple" }).click();
        await expect(companyInput).toHaveValue("");
        await expect(page.getByTestId("cfilter-company-apple")).toBeVisible();
        await companyInput.fill("Goo");
        await page.getByRole("option", { name: "Google" }).click();
        await page
            .getByTestId("cfilter-company-google")
            .getByRole("button")
            .click();
        await expect(page.getByTestId("cfilter-company-google")).toHaveCount(0);
        await expect(page.getByTestId("cfilter-company-apple")).toBeVisible();

        await addFilter.click();
        await page.getByRole("option", { name: "Rating" }).click();
        await page
            .getByTestId("cfilter-panel-rating")
            .getByRole("button", { name: "Rating", exact: true })
            .click();
        const ratingB = page
            .getByTestId("cfilter-rating-b")
            .getByRole("switch");
        await ratingB.click();
        await expect(ratingB).toHaveAttribute("aria-checked", "true");

        await addFilter.click();
        await page.getByRole("option", { name: "Date" }).click();
        await page
            .getByTestId("cfilter-panel-date")
            .getByRole("button", { name: "Date", exact: true })
            .click();
        const dateTrigger = page
            .getByTestId("cfilter-date")
            .getByRole("combobox");
        await expect(dateTrigger).toContainText("Select date");
        await dateTrigger.click();
        await expect(
            page.getByRole("dialog", { name: "Choose date" }),
        ).toBeVisible();
        await page.getByRole("button", { name: "Today" }).click();
        await expect(dateTrigger).not.toContainText("Select date");

        await addFilter.click();
        await page.getByRole("option", { name: "Industry" }).click();
        await page
            .getByTestId("cfilter-panel-industry")
            .getByRole("button", { name: "Industry", exact: true })
            .click();
        await expect(
            page.getByTestId("cfilter-industry-loading"),
        ).toBeVisible();
        await expect(page.getByTestId("cfilter-industry")).toBeVisible();
        const industryInput = page
            .getByTestId("cfilter-industry")
            .getByRole("combobox");
        await industryInput.fill("Tech");
        await page.getByRole("option", { name: "Technology" }).click();
        await expect(industryInput).toHaveValue("Technology");

        await expect(page.getByTestId("cfilter-summary")).toContainText(
            "5 active filters",
        );
        await expect(broadcastButton).toBeEnabled();
        await broadcastButton.click();

        await page
            .getByTestId("cfilter-remove-company")
            .locator("button")
            .click();
        await expect(
            page
                .getByTestId("cfilter-panel-company")
                .getByRole("button", { name: "Company", exact: true }),
        ).toHaveCount(0);
        await addFilter.click();
        await expect(
            page.getByRole("option", { name: "Company" }),
        ).toBeVisible();
        await page.keyboard.press("Escape");

        await page.getByTestId("cfilter-clear-all").locator("button").click();
        await expect(page.getByTestId("cfilter-empty")).toBeVisible();
        await expect(broadcastButton).toBeDisabled();
        await expect(addFilter).toBeEnabled();

        expect(diagnostics).toEqual([]);
    });

    test("saves, switches, updates, and deletes filter snapshots", async ({
        page,
    }) => {
        const diagnostics = collectPageDiagnostics(page);
        const addFilter = page.getByTestId("cfilter-add").getByRole("combobox");
        const snapshotSelect = page
            .getByTestId("cfilter-snapshot-select")
            .getByRole("combobox");
        const saveButton = page
            .getByTestId("cfilter-snapshot-save")
            .locator("button");
        const updateButton = page
            .getByTestId("cfilter-snapshot-update")
            .locator("button");
        const deleteButton = page
            .getByTestId("cfilter-snapshot-delete")
            .locator("button");

        await openWidgetPreview(page, {
            container: "widgets_core_filter",
            rootTestId: "cfilter-root",
            ready: page.getByTestId("cfilter-empty"),
        });

        await addFilter.click();
        await page.getByRole("option", { name: "Country" }).click();
        await page.getByTestId("cfilter-country").getByRole("combobox").click();
        await page.getByRole("option", { name: "Canada" }).click();
        await page.keyboard.press("Escape");

        await saveButton.click();
        await page
            .getByTestId("cfilter-snapshot-name")
            .locator("input")
            .fill("Canada set");
        await page
            .getByTestId("cfilter-snapshot-create-confirm")
            .locator("button")
            .click();
        await expect(snapshotSelect).toContainText("Canada set");
        await expect(page.getByTestId("cfilter-snapshot-dirty")).toHaveCount(0);
        await expect(updateButton).toBeDisabled();

        await addFilter.click();
        await page.getByRole("option", { name: "Industry" }).click();
        await page
            .getByTestId("cfilter-panel-industry")
            .getByRole("button", { name: "Industry", exact: true })
            .click();
        await page
            .getByTestId("cfilter-industry")
            .getByRole("combobox")
            .fill("Tech");
        await page.getByRole("option", { name: "Technology" }).click();
        await expect(page.getByTestId("cfilter-snapshot-dirty")).toBeVisible();
        await expect(updateButton).toBeEnabled();
        await updateButton.click();
        await expect(page.getByTestId("cfilter-snapshot-dirty")).toHaveCount(0);

        await saveButton.click();
        await page
            .getByTestId("cfilter-snapshot-name")
            .locator("input")
            .fill("Canada set");
        await page
            .getByTestId("cfilter-snapshot-create-confirm")
            .locator("button")
            .click();
        await expect(snapshotSelect).toContainText("Canada set");
        await page
            .getByTestId("cfilter-snapshot-create-cancel")
            .locator("button")
            .click();

        await saveButton.click();
        await page
            .getByTestId("cfilter-snapshot-name")
            .locator("input")
            .fill("Tech set");
        await page
            .getByTestId("cfilter-snapshot-create-confirm")
            .locator("button")
            .click();
        await expect(snapshotSelect).toContainText("Tech set");

        await page
            .getByTestId("cfilter-remove-industry")
            .locator("button")
            .click();
        await expect(page.getByTestId("cfilter-snapshot-dirty")).toBeVisible();
        await snapshotSelect.click();
        await page.getByRole("option", { name: "Canada set" }).click();
        await expect(
            page.getByRole("alertdialog", {
                name: "Discard unsaved changes?",
            }),
        ).toBeVisible();
        await page
            .getByTestId("cfilter-snapshot-switch-confirm")
            .locator("button")
            .click();
        await expect(snapshotSelect).toContainText("Canada set");
        await expect(page.getByTestId("cfilter-panel-industry")).toHaveCount(1);
        await expect(page.getByTestId("cfilter-snapshot-dirty")).toHaveCount(0);

        await addFilter.click();
        await page.getByRole("option", { name: "Company" }).click();
        await expect(page.getByTestId("cfilter-snapshot-dirty")).toBeVisible();
        await deleteButton.click();
        await page
            .getByTestId("cfilter-snapshot-delete-confirm")
            .locator("button")
            .click();
        await expect(snapshotSelect).not.toContainText("Canada set");
        await expect(deleteButton).toBeDisabled();
        await expect(page.getByTestId("cfilter-panel-company")).toHaveCount(1);

        expect(diagnostics).toEqual([]);
    });

    test("switches between stacked and horizontal layouts", async ({
        page,
    }) => {
        const diagnostics = collectPageDiagnostics(page);
        const addFilter = page.getByTestId("cfilter-add").getByRole("combobox");

        await openWidgetPreview(page, {
            container: "widgets_core_filter",
            rootTestId: "cfilter-root",
            ready: page.getByTestId("cfilter-empty"),
        });
        expect(
            await page
                .getByTestId("wframe-widget-header")
                .getByTestId("cfilter-add")
                .isVisible(),
        ).toBe(true);

        await addFilter.click();
        await page.getByRole("option", { name: "Country" }).click();
        await addFilter.click();
        await page.getByRole("option", { name: "Company" }).click();
        await expect(page.getByTestId("cfilter-panel-country")).toBeVisible();

        await page.getByTestId("cfilter-layout-horizontal").click();
        await expect(page.getByTestId("cfilter-row")).toBeVisible();
        await expect(page.getByTestId("cfilter-accordion")).toHaveCount(0);
        await expect(page.getByTestId("cfilter-tile-country")).toBeVisible();
        await expect(page.getByTestId("cfilter-tile-company")).toBeVisible();
        await expect(
            page.getByTestId("cfilter-layout-horizontal"),
        ).toHaveAttribute("aria-pressed", "true");

        const countryBox = await page
            .getByTestId("cfilter-tile-country")
            .boundingBox();
        const companyBox = await page
            .getByTestId("cfilter-tile-company")
            .boundingBox();
        if (!countryBox || !companyBox) {
            throw new Error("Expected filter tiles to render bounding boxes.");
        }
        expect(Math.abs(countryBox.y - companyBox.y)).toBeLessThan(20);
        expect(companyBox.x).toBeGreaterThan(countryBox.x);

        await page
            .getByTestId("cfilter-tile-country")
            .getByTestId("cfilter-country")
            .getByRole("combobox")
            .click();
        await page.getByRole("option", { name: "Canada" }).click();
        await page.keyboard.press("Escape");
        await expect(
            page.getByTestId("cfilter-country").getByRole("combobox"),
        ).toContainText("Canada");
        await page.setViewportSize({ width: 360, height: 800 });
        const narrowCountryBox = await page
            .getByTestId("cfilter-tile-country")
            .boundingBox();
        const narrowCompanyBox = await page
            .getByTestId("cfilter-tile-company")
            .boundingBox();
        if (!narrowCountryBox || !narrowCompanyBox) {
            throw new Error(
                "Expected narrow filter tiles to render bounding boxes.",
            );
        }
        expect(narrowCompanyBox.y).toBeGreaterThan(narrowCountryBox.y);
        expect(
            await page.evaluate(
                () => document.documentElement.scrollWidth <= window.innerWidth,
            ),
        ).toBe(true);
        await page.setViewportSize({ width: 1440, height: 900 });

        await page
            .getByTestId("cfilter-remove-company")
            .locator("button")
            .click();
        await expect(page.getByTestId("cfilter-tile-company")).toHaveCount(0);

        await page.getByTestId("cfilter-layout-vertical").click();
        await expect(page.getByTestId("cfilter-accordion")).toBeVisible();
        await expect(page.getByTestId("cfilter-tile-country")).toHaveCount(0);
        await expect(page.getByTestId("cfilter-panel-country")).toBeVisible();

        expect(diagnostics).toEqual([]);
    });
});
