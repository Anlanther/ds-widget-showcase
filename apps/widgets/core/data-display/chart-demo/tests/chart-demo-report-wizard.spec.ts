import { expect, test, type Locator, type Page } from "@playwright/test";
import {
    collectPageDiagnostics,
    openWidgetPreview,
} from "@testing-utils/testing-utils";

async function openChartDemo(page: Page): Promise<Locator> {
    const root = page.getByTestId("chart-demo-root");
    await openWidgetPreview(page, {
        container: "widgets_chart_demo",
        rootTestId: "chart-demo-root",
        ready: root.getByTestId("wkchart-root").locator(".highcharts-root"),
    });
    return root;
}

async function advanceToReview(page: Page, dialog: Locator): Promise<void> {
    await dialog.getByRole("button", { name: "Next" }).click();
    await dialog.getByRole("button", { name: "Next" }).click();

    await expect(page.getByTestId("chart-demo-report-recipients")).toBeVisible({
        timeout: 15000,
    });
    await page
        .getByTestId("chart-demo-report-recipients")
        .getByRole("combobox")
        .click();
    await page.getByRole("option", { name: /Avery Chen/ }).click();
    await page.keyboard.press("Escape");
    await page.getByTestId("chart-demo-report-email").click();
    await expect(
        page.getByTestId("chart-demo-report-email").getByRole("checkbox"),
    ).toBeChecked();

    await dialog.getByRole("button", { name: "Next" }).click();
    await dialog.getByRole("button", { name: "Next" }).click();
    await expect(dialog).toContainText("Review");
}

test.describe("chart demo report wizard", () => {
    test.describe.configure({ timeout: 120000 });

    test("schedules a chart report and shows a success message", async ({
        page,
    }) => {
        const diagnostics = collectPageDiagnostics(page);
        await openChartDemo(page);

        await page.getByTestId("chart-demo-schedule-report").click();
        const dialog = page.getByRole("dialog", {
            name: "Schedule chart report",
        });
        await expect(dialog).toBeVisible();

        await advanceToReview(page, dialog);
        await page.getByTestId("chart-demo-report-confirm-recurring").click();
        await expect(
            page
                .getByTestId("chart-demo-report-confirm-recurring")
                .getByRole("checkbox"),
        ).toBeChecked();
        await dialog.getByRole("button", { name: "Schedule report" }).click();

        await expect(
            page.getByTestId("chart-demo-report-message"),
        ).toContainText("scheduled for", { timeout: 15000 });
        await expect(dialog).toHaveCount(0);

        await expect.poll(() => diagnostics).toEqual([]);
    });

    test("keeps the dialog open when the save fails and supports retry", async ({
        page,
    }) => {
        const diagnostics = collectPageDiagnostics(page);
        await openChartDemo(page);

        await page.getByTestId("chart-demo-schedule-report").click();
        const dialog = page.getByRole("dialog", {
            name: "Schedule chart report",
        });
        await expect(dialog).toBeVisible();

        await advanceToReview(page, dialog);
        await page.getByTestId("chart-demo-report-confirm-recurring").click();
        await page.getByTestId("chart-demo-report-simulate-failure").click();
        await dialog.getByRole("button", { name: "Schedule report" }).click();

        await expect(dialog).toContainText(
            "Core demo service rejected the update.",
            { timeout: 15000 },
        );
        await expect(dialog).toBeVisible();

        await page.getByTestId("chart-demo-report-simulate-failure").click();
        await dialog.getByRole("button", { name: "Schedule report" }).click();
        await expect(
            page.getByTestId("chart-demo-report-message"),
        ).toContainText("scheduled for", { timeout: 15000 });

        await expect.poll(() => diagnostics).toEqual([]);
    });
});
