import { randomUUID } from "node:crypto";
import { expect, test } from "./fixtures/app-fixture";
import { APP_URLS } from "./models/url.model";
import { waitForWidgetRemotes } from "./utils/remotes";

interface WidgetStateEntry {
    readonly schemaVersion?: number;
    readonly state?: {
        readonly messages?: readonly { readonly text?: string }[];
        readonly activeFilters?: {
            readonly country?: readonly string[];
        };
    };
}

async function readWidgetStates(
    page: import("@playwright/test").Page,
): Promise<Record<string, WidgetStateEntry>> {
    return (await page.evaluate(async () => {
        const response = await fetch("/api/me/widget-state");
        return response.json();
    })) as Record<string, WidgetStateEntry>;
}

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
        await page.getByTestId("app-card-interopability-test").click();
        await expect(
            page
                .locator('[data-test="sendmsg-root"]:visible')
                .getByRole("heading", { name: "Send Message" })
                .first(),
        ).toBeVisible();
        await expect(page.getByTestId("widget-loading")).toHaveCount(0);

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
            page
                .locator('[data-test="sendmsg-root"]:visible')
                .getByRole("heading", { name: "Send Message" })
                .first(),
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

    test("core-filter restores active filters and prunes state on removal", async ({
        page,
        authorizePage,
    }) => {
        await page.goto(APP_URLS.root);
        await authorizePage.signIn();
        await page.getByTestId("app-card-orders").click();
        await expect(page.getByTestId("shell-tab-orders")).toBeVisible();
        await expect(
            page
                .getByTestId("core-grid-root")
                .getByRole("heading", { name: "Core Grid" })
                .first(),
        ).toBeVisible();
        await expect(page.getByTestId("widget-loading")).toHaveCount(0);

        await page.getByTestId("wsidebar-widgets-toggle").click();
        await page.getByTestId("wmenu-add-core-filter").click();
        await page.getByTestId("wmenu-close").click();

        const filterWidget = page.locator('[data-test="cfilter-root"]:visible');
        await expect(filterWidget).toHaveCount(1);
        await expect(
            filterWidget.getByRole("heading", { name: "Core Filter" }).first(),
        ).toBeVisible();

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
        await expect(
            page
                .getByTestId("core-grid-root")
                .getByRole("heading", { name: "Core Grid" })
                .first(),
        ).toBeVisible();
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

        await page
            .locator('[data-test="cfilter-root"]:visible')
            .getByTestId("wframe-remove")
            .locator("button")
            .click();
        await expect(
            page.locator('[data-test="cfilter-root"]:visible'),
        ).toHaveCount(0);
        await expect
            .poll(
                async () => {
                    const states = await readWidgetStates(page);
                    return Object.keys(states).filter((key) =>
                        key.endsWith(":filters"),
                    );
                },
                { timeout: 10000 },
            )
            .toEqual([]);
    });
});
