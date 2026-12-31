import { randomUUID } from "node:crypto";
import { expect, test } from "../fixtures/app-fixture";
import { APP_URLS } from "../models/url.model";
import { readWidgetStates } from "../utils/backend";
import { waitForWidgetRemotes } from "../utils/remotes";

test.describe("persisted widget state", () => {
    test.describe.configure({ timeout: 120000 });

    test.beforeAll(async () => {
        await waitForWidgetRemotes();
    });

    test("receive-message restores message history after reload and clear persists", async ({
        page,
        authorizePage,
    }) => {
        await page.goto(APP_URLS.root);
        await authorizePage.signIn();
        await page
            .getByTestId("apps-grid")
            .getByTestId("app-card-core-dashboard")
            .click();
        await expect(
            page.locator('[data-test="sendmsg-root"]:visible'),
        ).toBeVisible();
        await expect(page.getByTestId("wframe-loading")).toHaveCount(0);

        const messageText = `Persisted message ${randomUUID()}`;
        const sendWidget = page.locator('[data-test="sendmsg-root"]:visible');
        const receiveWidget = page.locator(
            '[data-test="recvmsg-root"]:visible',
        );

        await sendWidget
            .getByTestId("sendmsg-text")
            .locator("input")
            .fill(messageText);
        await sendWidget.getByTestId("sendmsg-send").locator("button").click();
        await expect(receiveWidget.getByText(messageText)).toBeVisible();

        await expect
            .poll(
                async () => {
                    const states = await readWidgetStates(page);
                    return Object.values(states).some(
                        (entry) =>
                            entry.state?.messages?.some(
                                (message) => message.text === messageText,
                            ) === true,
                    );
                },
                { timeout: 10000 },
            )
            .toBe(true);

        await page.reload();
        await expect(
            page.locator('[data-test="sendmsg-root"]:visible'),
        ).toBeVisible();
        await expect(
            page
                .locator('[data-test="recvmsg-root"]:visible')
                .getByText(messageText),
        ).toBeVisible();

        await page
            .locator('[data-test="recvmsg-root"]:visible')
            .getByTestId("recvmsg-clear")
            .locator("button")
            .click();
        await expect(
            page
                .locator('[data-test="recvmsg-root"]:visible')
                .getByText(messageText),
        ).toHaveCount(0);

        await expect
            .poll(
                async () => {
                    const states = await readWidgetStates(page);
                    return Object.values(states).some(
                        (entry) =>
                            entry.state?.messages?.some(
                                (message) => message.text === messageText,
                            ) === true,
                    );
                },
                { timeout: 10000 },
            )
            .toBe(false);

        await page.reload();
        await expect(
            page
                .locator('[data-test="recvmsg-root"]:visible')
                .getByText(messageText),
        ).toHaveCount(0);
    });

    test("core-filter restores active filters after reload and persists clearing", async ({
        page,
        authorizePage,
    }) => {
        await page.goto(APP_URLS.root);
        await authorizePage.signIn();
        await page
            .getByTestId("apps-grid")
            .getByTestId("app-card-core-dashboard")
            .click();
        await expect(
            page.getByTestId("shell-tab-core-dashboard"),
        ).toBeVisible();
        await page.getByTestId("wsidebar-nav-typical-dashboard").click();
        await expect(page.getByTestId("core-grid-root")).toBeVisible();
        await expect(page.getByTestId("wframe-loading")).toHaveCount(0);

        const filterWidget = page.locator('[data-test="cfilter-root"]:visible');
        await expect(filterWidget).toHaveCount(1);
        await expect(filterWidget).toBeVisible();

        await filterWidget
            .getByTestId("cfilter-add")
            .getByRole("combobox")
            .click();
        await page.getByRole("option", { name: "Country" }).click();
        await expect(
            filterWidget
                .getByTestId("cfilter-panel-country")
                .getByRole("button", { name: "Country", exact: true }),
        ).toHaveAttribute("aria-expanded", "true");
        await filterWidget
            .getByTestId("cfilter-country")
            .getByRole("combobox")
            .click();
        await page.getByRole("option", { name: "Canada" }).click();
        await page.keyboard.press("Escape");

        await expect
            .poll(
                async () => {
                    const states = await readWidgetStates(page);
                    const entry = Object.entries(states).find(([key]) =>
                        key.endsWith(":filters"),
                    );
                    return entry?.[1].state?.activeFilters?.country ?? [];
                },
                { timeout: 10000 },
            )
            .toContain("Canada");

        await page.reload();
        await page.getByTestId("wsidebar-nav-typical-dashboard").click();
        await expect(page.getByTestId("core-grid-root")).toBeVisible();
        await expect(
            page
                .locator('[data-test="cfilter-root"]:visible')
                .getByTestId("cfilter-country")
                .getByRole("combobox"),
        ).toContainText("Canada");

        await page
            .locator('[data-test="cfilter-root"]:visible')
            .getByTestId("cfilter-clear-all")
            .locator("button")
            .click();
        await expect
            .poll(
                async () => {
                    const states = await readWidgetStates(page);
                    const entry = Object.entries(states).find(([key]) =>
                        key.endsWith(":filters"),
                    );
                    return entry?.[1].state?.activeFilters ?? null;
                },
                { timeout: 10000 },
            )
            .toEqual({});
    });
});
