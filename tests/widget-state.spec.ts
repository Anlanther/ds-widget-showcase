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
        await page
            .getByRole("button", { name: "Open Interopability Test" })
            .click();
        await expect(
            page.getByRole("heading", { name: "Send Message" }).first(),
        ).toBeVisible();
        await expect(page.getByText("Loading widget remote...")).toHaveCount(0);

        const messageText = `Persisted message ${randomUUID()}`;
        const sendWidget = page.locator("app-send-message:visible");
        const receiveWidget = page.locator("app-receive-message:visible");

        await sendWidget
            .getByRole("textbox", { name: "Message", exact: true })
            .fill(messageText);
        await sendWidget
            .getByRole("button", { name: "Send", exact: true })
            .click();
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
            page.getByRole("heading", { name: "Send Message" }).first(),
        ).toBeVisible();
        await expect(
            page.locator("app-receive-message:visible").getByText(messageText),
        ).toBeVisible();

        await page
            .locator("app-receive-message:visible")
            .getByRole("button", { name: "Clear" })
            .click();
        await expect(
            page.locator("app-receive-message:visible").getByText(messageText),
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
            page.locator("app-receive-message:visible").getByText(messageText),
        ).toHaveCount(0);
    });

    test("core-filter restores active filters and prunes state on removal", async ({
        page,
        authorizePage,
    }) => {
        await page.goto(APP_URLS.root);
        await authorizePage.signIn();
        await page.getByRole("button", { name: "Open Orders" }).click();
        await expect(page.getByRole("tab", { name: "Orders" })).toBeVisible();
        await expect(
            page.getByRole("heading", { name: "Core Grid" }).first(),
        ).toBeVisible();
        await expect(page.getByText("Loading widget remote...")).toHaveCount(0);

        await page.getByRole("button", { name: "Widgets" }).click();
        await page
            .getByRole("button", {
                name: "Add Core Filter widget to the workspace",
            })
            .click();
        await page
            .getByRole("button", { name: "Close widget menu" })
            .click();

        const filterWidget = page.locator("app-core-filter:visible");
        await expect(filterWidget).toHaveCount(1);
        await expect(
            filterWidget.getByRole("heading", { name: "Core Filter" }).first(),
        ).toBeVisible();

        await filterWidget
            .getByRole("combobox", { name: "Add filter" })
            .click();
        await page.getByRole("option", { name: "Country" }).click();
        await filterWidget
            .getByRole("button", { name: "Country", exact: true })
            .click();
        await filterWidget
            .getByRole("combobox", { name: "Countries" })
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
            page.getByRole("heading", { name: "Core Grid" }).first(),
        ).toBeVisible();
        await expect(
            page.locator("app-core-filter:visible").getByRole("combobox", {
                name: "Countries",
            }),
        ).toContainText("Canada");

        await page.locator("app-core-filter:visible").getByRole("button", {
            name: "Clear all",
        }).click();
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
            .locator("app-core-filter:visible")
            .getByRole("button", { name: "Remove Core Filter" })
            .click();
        await expect(page.locator("app-core-filter:visible")).toHaveCount(0);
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
