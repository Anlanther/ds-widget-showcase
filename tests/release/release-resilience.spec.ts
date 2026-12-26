import type { Locator } from "@playwright/test";
import { expect, test } from "../fixtures/app-fixture";
import type { CatalogueResponse } from "../models/release.model";
import { APP_URLS } from "../models/url.model";
import {
    openResearchWorkspace,
    openResearchWorkspaceApp,
    selectInstrumentAndVerifyResearchFlow,
    useDeployedCatalogueRuntime,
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
        await openResearchWorkspace(page);
        await selectInstrumentAndVerifyResearchFlow(page);
        await expect
            .poll(async () => {
                const widgets = await page.evaluate(async () => {
                    const response = await fetch("/api/me/workspace-widgets");
                    return (await response.json()) as Record<string, unknown[]>;
                });
                return widgets["app:builtin:research-workspace:research"]
                    ?.length;
            })
            .toBe(3);
        const placementsBefore = await page.evaluate(async () => {
            const response = await fetch("/api/me/workspace-widgets");
            const widgets = (await response.json()) as Record<
                string,
                readonly { metadata?: { uuid?: string } }[]
            >;
            return widgets["app:builtin:research-workspace:research"]?.map(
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
                "/api/environments/development/disabled-widgets/security-search",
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

        await openResearchWorkspaceApp(page);
        const unavailable = page
            .getByTestId("widget-unavailable")
            .filter({ hasText: "Security Search" });
        await expect(unavailable).toBeVisible();
        await expect(unavailable).toContainText("Simulated broken remote");
        await expectWidgetStateFillsHost(unavailable);
        await expect(
            page.locator('[data-test="credrat-root"]:visible'),
        ).toBeVisible();
        const placementsDuring = await page.evaluate(async () => {
            const response = await fetch("/api/me/workspace-widgets");
            const widgets = (await response.json()) as Record<
                string,
                readonly { metadata?: { uuid?: string } }[]
            >;
            return widgets["app:builtin:research-workspace:research"]?.map(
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
                "/api/environments/development/disabled-widgets/security-search",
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
                    entry.widgetType === "security-search" &&
                    entry.reason === "Simulated broken remote",
            ),
        ).toBe(true);
        expect(
            restored.audit.some(
                (entry) =>
                    entry.action === "restore" &&
                    entry.widgetType === "security-search",
            ),
        ).toBe(true);

        await openResearchWorkspace(page);
        await selectInstrumentAndVerifyResearchFlow(page);
    });

    test("loads only used widgets and isolates a failed remote from unrelated workspaces", async ({
        page,
        authorizePage,
    }) => {
        let failCreditRatings = true;
        await page.route(
            "**/releases/widgets/issuer-research/credit-ratings/1.2.0/**",
            async (route) => {
                if (failCreditRatings) {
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
        await authorizePage.signInAs("analyst");
        await expect(page.getByTestId("apps-heading")).toBeVisible();
        await page.getByTestId("app-card-research-workspace").click();
        const securitySearch = page.locator(
            '[data-test="secsearch-root"]:visible',
        );
        await expect(securitySearch).toBeVisible();
        const failedCreditRatings = page
            .getByTestId("widget-loading-error")
            .filter({ hasText: "Credit Ratings" });
        await expect(failedCreditRatings).toBeVisible({ timeout: 15000 });
        await expect(
            failedCreditRatings.getByTestId("widget-retry"),
        ).toBeVisible();
        await expectWidgetStateFillsHost(failedCreditRatings);
        const exposure = page.locator('[data-test="pfexpo-root"]:visible');
        await expect(exposure).toBeVisible();
        await securitySearch
            .getByTestId("secsearch-select-instrument-001")
            .locator("button")
            .click();
        await expect(exposure.getByTestId("pfexpo-weight")).toContainText(
            "2.4%",
            { timeout: 15000 },
        );

        const expectedResearchRemotes = [
            "http://localhost:4300/releases/widgets/issuer-research/security-search/1.2.0/remoteEntry.js",
            "http://localhost:4300/releases/widgets/issuer-research/credit-ratings/1.2.0/remoteEntry.js",
            "http://localhost:4300/releases/widgets/portfolio-exposure/portfolio-exposure/1.1.0/remoteEntry.js",
        ];
        const requestedResearchRemotes = [...new Set(remoteEntryRequests)];
        const unusedStartupRemotes = requestedResearchRemotes.filter(
            (url) => !expectedResearchRemotes.includes(url),
        );
        expect(requestedResearchRemotes.sort()).toEqual(
            [...expectedResearchRemotes].sort(),
        );
        expect(unusedStartupRemotes).toEqual([]);
        console.log(
            `[pilot-measurement] catalogueStartupRequests=${JSON.stringify({
                catalogueRequests: catalogueRequests.length,
                usedRemoteEntryRequests: requestedResearchRemotes.length,
                unusedRemoteEntryRequests: unusedStartupRemotes.length,
            })}`,
        );

        await page.getByTestId("shell-tab-apps").click();
        await page.getByTestId("app-card-operational-risk").click();
        await expect(
            page.getByTestId("shell-tab-operational-risk"),
        ).toBeVisible();
        await page.getByTestId("wsidebar-nav-incidents").click();
        await expect(
            page.locator('[data-test="cfilter-root"]:visible'),
        ).toBeVisible();
        await expect(
            page.locator('[data-test="core-grid-root"]:visible'),
        ).toBeVisible();
        await expect(
            page.locator('[data-test="core-chart-root"]:visible'),
        ).toBeVisible();
        await expect(
            page.locator('[data-test="widget-loading-error"]:visible'),
        ).toHaveCount(0);

        await page.getByTestId("shell-tab-research-workspace").click();
        failCreditRatings = false;
        const errorCard = page
            .locator('[data-test="widget-loading-error"]:visible')
            .filter({ hasText: "Credit Ratings" });
        await expect(errorCard).toBeVisible();
        await errorCard.getByTestId("widget-retry").click();
        const creditRatings = page.locator(
            '[data-test="credrat-root"]:visible',
        );
        await expect(creditRatings).toBeVisible({ timeout: 15000 });
        await securitySearch
            .getByTestId("secsearch-select-instrument-001")
            .locator("button")
            .click();
        await expect(creditRatings.getByTestId("credrat-rating")).toContainText(
            "AA-",
            { timeout: 15000 },
        );
    });
});
