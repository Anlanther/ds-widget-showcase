import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";

const CORE_FILTER_URL = "http://localhost:4300/widgets/widgets_core_filter/";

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

test.describe("core filter widget", () => {
    test.describe.configure({ timeout: 120000 });

    test("builds, edits, removes, and clears filters", async ({ page }) => {
        const diagnostics = collectDiagnostics(page);
        const addFilter = page.getByRole("combobox", { name: "Add filter" });
        const broadcastButton = page.getByRole("button", {
            name: "Broadcast filters",
        });

        await page.goto(CORE_FILTER_URL);
        await expect(
            page.getByRole("heading", { name: "Core Filter" }).first(),
        ).toBeVisible();
        await expect(
            page.getByRole("heading", { name: "No active filters" }),
        ).toBeVisible();
        await expect(broadcastButton).toBeDisabled();

        await addFilter.click();
        await page.getByRole("option", { name: "Country" }).click();
        const countryTrigger = page.getByRole("button", {
            name: "Country",
            exact: true,
        });
        await expect(countryTrigger).toHaveAttribute("aria-expanded", "true");
        await page.getByRole("combobox", { name: "Countries" }).click();
        await page.getByRole("option", { name: "Canada" }).click();
        await page.getByRole("option", { name: "France" }).click();
        await page.keyboard.press("Escape");
        await expect(
            page.getByRole("combobox", { name: "Countries" }),
        ).toContainText("Canada, France");

        await addFilter.click();
        await expect(
            page.getByRole("option", { name: "Country" }),
        ).toHaveCount(0);
        await page.getByRole("option", { name: "Company" }).click();
        await page
            .getByRole("button", { name: "Company", exact: true })
            .click();
        const companyInput = page.getByRole("combobox", {
            name: "Companies",
        });
        await companyInput.fill("App");
        await page.getByRole("option", { name: "Apple" }).click();
        await expect(companyInput).toHaveValue("");
        await expect(
            page.getByRole("button", { name: "Remove company Apple" }),
        ).toBeVisible();
        await companyInput.fill("Goo");
        await page.getByRole("option", { name: "Google" }).click();
        await page
            .getByRole("button", { name: "Remove company Google" })
            .click();
        await expect(
            page.getByRole("button", { name: "Remove company Google" }),
        ).toHaveCount(0);
        await expect(
            page.getByRole("button", { name: "Remove company Apple" }),
        ).toBeVisible();

        await addFilter.click();
        await page.getByRole("option", { name: "Rating" }).click();
        await page
            .getByRole("button", { name: "Rating", exact: true })
            .click();
        const ratingB = page.getByRole("switch", { name: "B" });
        await ratingB.click();
        await expect(ratingB).toHaveAttribute("aria-checked", "true");

        await addFilter.click();
        await page.getByRole("option", { name: "Date" }).click();
        await page.getByRole("button", { name: "Date", exact: true }).click();
        const dateTrigger = page.getByRole("combobox", { name: "Date" });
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
            .getByRole("button", { name: "Industry", exact: true })
            .click();
        const industryInput = page.getByRole("combobox", {
            name: "Industry",
        });
        await industryInput.fill("Tech");
        await page.getByRole("option", { name: "Technology" }).click();
        await expect(industryInput).toHaveValue("Technology");

        await expect(page.getByText("5 active filters")).toBeVisible();
        await expect(broadcastButton).toBeEnabled();
        await broadcastButton.click();

        await page
            .getByRole("button", { name: "Remove Company filter" })
            .click();
        await expect(
            page.getByRole("button", { name: "Company", exact: true }),
        ).toHaveCount(0);
        await addFilter.click();
        await expect(
            page.getByRole("option", { name: "Company" }),
        ).toBeVisible();
        await page.keyboard.press("Escape");

        await page.getByRole("button", { name: "Clear all" }).click();
        await expect(
            page.getByRole("heading", { name: "No active filters" }),
        ).toBeVisible();
        await expect(broadcastButton).toBeDisabled();
        await expect(addFilter).toBeEnabled();

        expect(diagnostics).toEqual([]);
    });
});
