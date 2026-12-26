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
        const addFilter = page.getByTestId("cfilter-add").getByRole("combobox");
        const broadcastButton = page
            .getByTestId("cfilter-broadcast")
            .locator("button");

        await page.goto(CORE_FILTER_URL);
        await expect(
            page
                .getByTestId("cfilter-root")
                .getByRole("heading", { name: "Core Filter" })
                .first(),
        ).toBeVisible();
        await expect(page.getByTestId("cfilter-empty")).toBeVisible();
        await expect(broadcastButton).toBeDisabled();

        await addFilter.click();
        await page.getByRole("option", { name: "Country" }).click();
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
});
