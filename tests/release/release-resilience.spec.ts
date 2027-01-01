import type { Locator } from "@playwright/test";
import { expect, test } from "../fixtures/app-fixture";
import type { CatalogueResponse } from "../models/release.model";
import { APP_URLS } from "../models/url.model";
import {
    openCoreDashboard,
    openCoreDashboardApp,
    useDeployedCatalogueRuntime,
    verifyCoreDashboardWidgets,
} from "./release-context";

async function expectWidgetStateFillsHost(state: Locator): Promise<void> {
    await expect
        .poll(async () =>
            state.evaluate((element) => {
                const host = element.parentElement;
                if (!host) {
                    return false;
                }
                const stateRect = element.getBoundingClientRect();
                const hostRect = host.getBoundingClientRect();
                return (
                    stateRect.height > 0 &&
                    Math.abs(stateRect.height - hostRect.height) <= 1
                );
            }),
        )
        .toBe(true);
}

test.describe("release resilience", () => {
    test.describe.configure({ timeout: 180000 });

    test.beforeEach(async ({ page }) => {
        await useDeployedCatalogueRuntime(page);
    });

    test("disables and restores a widget with an unavailable placeholder preserving placement", async ({
        page,
        authorizePage,
    }) => {
        await page.goto(APP_URLS.root);
        await authorizePage.signInAs("admin");
        await openCoreDashboard(page);
        await verifyCoreDashboardWidgets(page);
        await expect
            .poll(async () => {
                const widgets = await page.evaluate(async () => {
                    const response = await fetch("/api/me/workspace-widgets");
                    return (await response.json()) as Record<string, unknown[]>;
                });
                return widgets["app:core-dashboard:typical-dashboard"]?.length;
            })
            .toBe(3);
        const placementsBefore = await page.evaluate(async () => {
            const response = await fetch("/api/me/workspace-widgets");
            const widgets = (await response.json()) as Record<
                string,
                readonly { metadata?: { uuid?: string } }[]
            >;
            return widgets["app:core-dashboard:typical-dashboard"]?.map(
                (widget) => widget.metadata?.uuid,
            );
        });

        const disabled = await page.evaluate(async () => {
            const catalogueResponse = await fetch(
                "/api/catalogues/development",
            );
            const catalogue =
                (await catalogueResponse.json()) as CatalogueResponse;
            const response = await fetch(
                "/api/environments/development/disabled-widgets/core-chart",
                {
                    method: "PUT",
                    headers: { "content-type": "application/json" },
                    body: JSON.stringify({
                        disabled: true,
                        expectedCatalogueRevision: catalogue.catalogueRevision,
                        reason: "Simulated broken remote",
                    }),
                },
            );
            return {
                status: response.status,
                body: (await response.json()) as {
                    catalogueRevision?: number;
                },
            };
        });
        expect(disabled.status).toBe(200);
        expect(disabled.body.catalogueRevision).toBe(2);

        await openCoreDashboardApp(page);
        await page.getByTestId("wsidebar-nav-typical-dashboard").click();
        const unavailable = page
            .getByTestId("wframe-error")
            .filter({ hasText: "Core Chart" });
        await expect(unavailable).toBeVisible();
        await expect(unavailable).toContainText("Simulated broken remote");
        await expectWidgetStateFillsHost(unavailable);
        await expect(
            page.locator('[data-test="core-grid-root"]:visible'),
        ).toBeVisible();
        const placementsDuring = await page.evaluate(async () => {
            const response = await fetch("/api/me/workspace-widgets");
            const widgets = (await response.json()) as Record<
                string,
                readonly { metadata?: { uuid?: string } }[]
            >;
            return widgets["app:core-dashboard:typical-dashboard"]?.map(
                (widget) => widget.metadata?.uuid,
            );
        });
        expect(placementsDuring).toEqual(placementsBefore);

        const restored = await page.evaluate(async () => {
            const catalogueResponse = await fetch(
                "/api/catalogues/development",
            );
            const catalogue =
                (await catalogueResponse.json()) as CatalogueResponse;
            const response = await fetch(
                "/api/environments/development/disabled-widgets/core-chart",
                {
                    method: "PUT",
                    headers: { "content-type": "application/json" },
                    body: JSON.stringify({
                        disabled: false,
                        expectedCatalogueRevision: catalogue.catalogueRevision,
                        reason: "Restored after verification",
                    }),
                },
            );
            const auditResponse = await fetch("/api/releases/audit");
            const audit = (await auditResponse.json()) as readonly {
                action?: string;
                reason?: string;
                widgetType?: string;
            }[];
            return {
                status: response.status,
                catalogueRevision: (
                    (await response.json()) as { catalogueRevision?: number }
                ).catalogueRevision,
                audit,
            };
        });
        expect(restored.status).toBe(200);
        expect(restored.catalogueRevision).toBe(3);
        expect(
            restored.audit.some(
                (entry) =>
                    entry.action === "disable" &&
                    entry.widgetType === "core-chart" &&
                    entry.reason === "Simulated broken remote",
            ),
        ).toBe(true);
        expect(
            restored.audit.some(
                (entry) =>
                    entry.action === "restore" &&
                    entry.widgetType === "core-chart",
            ),
        ).toBe(true);

        await page.reload();
        await page.getByTestId("wsidebar-nav-typical-dashboard").click();
        await verifyCoreDashboardWidgets(page);
    });

    test("loads only used widgets and isolates a failed remote from unrelated workspaces", async ({
        page,
        authorizePage,
    }) => {
        let failCoreChart = true;
        await page.route(
            "**/releases/widgets/showcase-examples/core-chart/1.2.0/**",
            async (route) => {
                if (failCoreChart) {
                    await route.fulfill({
                        status: 503,
                        contentType: "text/plain",
                        headers: { "access-control-allow-origin": "*" },
                        body: "Simulated remote failure",
                    });
                    return;
                }
                await route.continue();
            },
        );
        const remoteEntryRequests: string[] = [];
        const catalogueRequests: string[] = [];
        page.on("request", (request) => {
            const url = request.url();
            if (url.includes("/remoteEntry.js")) {
                remoteEntryRequests.push(url);
            }
            if (url.endsWith("/api/catalogues/development")) {
                catalogueRequests.push(url);
            }
        });

        await page.goto(APP_URLS.root);
        await authorizePage.signInAs("admin");
        await expect(page.getByTestId("apps-heading")).toBeVisible();
        await page
            .getByTestId("apps-grid")
            .getByTestId("app-card-core-dashboard")
            .click();
        await page.getByTestId("wsidebar-nav-typical-dashboard").click();
        await expect(
            page.getByTestId("core-grid-root").locator(".ag-row").first(),
        ).toBeVisible({ timeout: 15000 });
        const failedChart = page
            .getByTestId("wframe-error")
            .filter({ hasText: "Core Chart" });
        await expect(failedChart).toBeVisible({ timeout: 15000 });
        await expect(failedChart.getByTestId("wframe-retry")).toBeVisible();
        await expectWidgetStateFillsHost(failedChart);
        await expect(
            page.locator('[data-test="cfilter-root"]:visible'),
        ).toBeVisible();

        const expectedRemotes = [
            "http://localhost:4300/releases/widgets/showcase-examples/core-filter/1.2.0/remoteEntry.js",
            "http://localhost:4300/releases/widgets/showcase-examples/core-grid/1.2.0/remoteEntry.js",
            "http://localhost:4300/releases/widgets/showcase-examples/core-chart/1.2.0/remoteEntry.js",
            "http://localhost:4300/releases/widgets/showcase-examples/message-logger/1.2.0/remoteEntry.js",
            "http://localhost:4300/releases/widgets/showcase-examples/receive-message/1.2.0/remoteEntry.js",
            "http://localhost:4300/releases/widgets/showcase-examples/send-message/1.2.0/remoteEntry.js",
            "http://localhost:4300/releases/widgets/showcase-examples/showcase-console/1.2.0/remoteEntry.js",
        ];
        const requestedRemotes = [...new Set(remoteEntryRequests)];
        const unusedStartupRemotes = requestedRemotes.filter(
            (url) => !expectedRemotes.includes(url),
        );
        expect(requestedRemotes.sort()).toEqual([...expectedRemotes].sort());
        expect(unusedStartupRemotes).toEqual([]);
        console.log(
            `[pilot-measurement] catalogueStartupRequests=${JSON.stringify({
                catalogueRequests: catalogueRequests.length,
                usedRemoteEntryRequests: requestedRemotes.length,
                unusedRemoteEntryRequests: unusedStartupRemotes.length,
            })}`,
        );

        await page.getByTestId("wsidebar-nav-ai-demo").click();
        await expect(page.getByTestId("core-chat-root")).toBeVisible();
        await expect(
            page.getByTestId("wframe-error").filter({ hasText: "Core Chart" }),
        ).toBeHidden();

        await page.getByTestId("wsidebar-nav-typical-dashboard").click();
        failCoreChart = false;
        const errorCard = page
            .locator('[data-test="wframe-error"]:visible')
            .filter({ hasText: "Core Chart" });
        await expect(errorCard).toBeVisible();
        await errorCard.getByTestId("wframe-retry").click();
        const chart = page.locator('[data-test="core-chart-root"]:visible');
        await expect(chart).toBeVisible({ timeout: 15000 });
        await expect(chart.locator(".highcharts-root")).toBeVisible({
            timeout: 20000,
        });
    });
});
