import { expect, test } from "@playwright/test";

const SHOWCASE_CONSOLE_URL =
    "http://localhost:4300/widgets/widgets_showcase_console/";

test.describe("showcase console widget", () => {
    test("shows a disconnected state in the standalone remote preview", async ({
        page,
    }) => {
        await page.goto(SHOWCASE_CONSOLE_URL);
        await expect(
            page
                .getByTestId("sconsole-root")
                .getByRole("heading", { name: "Showcase Console Widget" })
                .first(),
        ).toBeVisible();
        await expect(page.getByTestId("sconsole-disconnected")).toBeVisible();
        await expect(
            page.getByTestId("sconsole-open-app").locator("button"),
        ).toBeDisabled();
    });
});
