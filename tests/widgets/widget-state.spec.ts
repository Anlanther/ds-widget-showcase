import { randomUUID } from "node:crypto";
import { expect, test } from "../fixtures/app-fixture";
import { APP_URLS } from "../models/url.model";
import { fetchApi, fetchJson, readWidgetStates } from "../utils/backend";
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
        await expect(page.getByTestId("grid-demo-root")).toBeVisible();
        await expect(page.getByTestId("wframe-loading")).toHaveCount(0);

        const filterWidget = page.locator('[data-test="cfilter-root"]:visible');
        const filterHeader = page.locator(
            '[data-test="wframe-widget-header"]:visible',
        );
        await expect(filterWidget).toHaveCount(1);
        await expect(filterWidget).toBeVisible();

        await filterHeader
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

        await filterHeader.getByTestId("cfilter-layout-horizontal").click();
        await expect(
            filterWidget.getByTestId("cfilter-tile-country"),
        ).toBeVisible();
        await expect
            .poll(
                async () => {
                    const states = await readWidgetStates(page);
                    const entry = Object.entries(states).find(([key]) =>
                        key.endsWith(":layout"),
                    );
                    return entry?.[1].state?.layoutMode ?? null;
                },
                { timeout: 10000 },
            )
            .toBe("horizontal");

        await page.reload();
        await page.getByTestId("wsidebar-nav-typical-dashboard").click();
        await expect(page.getByTestId("grid-demo-root")).toBeVisible();
        await expect(
            page
                .locator('[data-test="cfilter-root"]:visible')
                .getByTestId("cfilter-country")
                .getByRole("combobox"),
        ).toContainText("Canada");
        await expect(
            page
                .locator('[data-test="cfilter-root"]:visible')
                .getByTestId("cfilter-tile-country"),
        ).toBeVisible();

        await page
            .locator('[data-test="wframe-widget-header"]:visible')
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

    test("core-filter snapshots persist and feature policies gate widget state", async ({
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
        const filterHeader = page.locator(
            '[data-test="wframe-widget-header"]:visible',
        );
        await expect(filterWidget).toHaveCount(1);
        await filterHeader
            .getByTestId("cfilter-snapshot-save")
            .locator("button")
            .click();
        await page
            .getByTestId("cfilter-snapshot-name")
            .locator("input")
            .fill("Persisted set");
        await page
            .getByTestId("cfilter-snapshot-create-confirm")
            .locator("button")
            .click();

        await expect
            .poll(
                async () => {
                    const states = await readWidgetStates(page);
                    const entry = Object.entries(states).find(([key]) =>
                        key.endsWith(":snapshots"),
                    );
                    return entry?.[1].state?.snapshots?.some(
                        (snapshot: { readonly name?: string }) =>
                            snapshot.name === "Persisted set",
                    );
                },
                { timeout: 10000 },
            )
            .toBe(true);

        await page.reload();
        await page.getByTestId("wsidebar-nav-typical-dashboard").click();
        await expect(page.getByTestId("core-grid-root")).toBeVisible();
        await expect(
            page
                .locator('[data-test="wframe-widget-header"]:visible')
                .getByTestId("cfilter-snapshot-select")
                .getByRole("combobox"),
        ).toContainText("Persisted set");

        const policies = await fetchJson<{ readonly revision: number }>(
            page,
            "/api/access-policies",
        );
        const saved = await fetchApi<{ readonly revision: number }>(
            page,
            "/api/access-policies",
            {
                method: "PUT",
                headers: { "content-type": "application/json" },
                body: JSON.stringify({
                    expectedRevision: policies.revision,
                    policy: {
                        resource: {
                            kind: "widget",
                            widgetType: "core-filter",
                            appId: "core-dashboard",
                            workspaceKey: "typical-dashboard",
                        },
                        features: {
                            saveStates: {
                                enabled: false,
                            },
                        },
                    },
                }),
            },
        );
        expect(saved.status).toBe(200);

        const hiddenStates = await fetchJson<Record<string, unknown>>(
            page,
            "/api/me/widget-state",
        );
        expect(
            Object.keys(hiddenStates).some((key) => key.endsWith(":snapshots")),
        ).toBe(false);

        const removed = await fetchApi<{ readonly revision: number }>(
            page,
            `/api/access-policies/${encodeURIComponent("widget:core-dashboard:typical-dashboard:core-filter")}`,
            {
                method: "DELETE",
                headers: { "content-type": "application/json" },
                body: JSON.stringify({ expectedRevision: saved.body.revision }),
            },
        );
        expect(removed.status).toBe(200);
    });
});
