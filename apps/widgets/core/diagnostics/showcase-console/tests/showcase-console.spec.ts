import { expect, test } from "@playwright/test";
import {
    collectPageDiagnostics,
    openWidgetPreview,
} from "@testing-utils/testing-utils";

test.describe("showcase console widget", () => {
    test("shows a disconnected state in the standalone remote preview", async ({
        page,
    }) => {
        const diagnostics = collectPageDiagnostics(page);
        await openWidgetPreview(page, {
            container: "widgets_showcase_console",
            rootTestId: "sconsole-root",
            ready: page.getByTestId("sconsole-disconnected"),
        });
        await expect(page.getByTestId("sconsole-root")).toBeVisible();
        await expect(page.getByTestId("sconsole-disconnected")).toBeVisible();
        await expect(
            page.getByTestId("sconsole-open-app").locator("button"),
        ).toBeDisabled();
        expect(diagnostics).toEqual([]);
    });
});
