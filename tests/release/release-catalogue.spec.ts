import type { Page } from "@playwright/test";
import { DateService } from "../../libs/date-service/src/index";
import { expect, test } from "../fixtures/app-fixture";
import { APP_URLS } from "../models/url.model";

interface PointerResponse {
    readonly projectId?: string;
    readonly releaseId?: string;
    readonly revision?: number;
    readonly previousReleaseId?: string | null;
}

interface CatalogueEntry {
    readonly widgetType: string;
    readonly version: string;
    readonly releaseId: string;
    readonly projectId: string;
    readonly remoteEntry: string;
    readonly disabled: boolean;
    readonly disabledReason?: string;
}

interface CatalogueResponse {
    readonly environment: string;
    readonly catalogueRevision: number;
    readonly entries: readonly CatalogueEntry[];
}

interface PointerMutationResponse {
    readonly pointer?: PointerResponse;
    readonly catalogueRevision?: number;
    readonly audit?: { readonly action?: string; readonly reason?: string };
}

async function useDeployedCatalogueRuntime(page: Page): Promise<void> {
    await page.route("**/runtime-config.json", async (route) => {
        await route.fulfill({
            status: 200,
            contentType: "application/json",
            body: JSON.stringify({
                remoteManifestUrl: "module-federation.manifest.json",
                catalogueUrl: "/api/catalogues/development",
                allowedRemoteOrigins: ["http://localhost:4300"],
                apiBaseUrl: "",
                apiAuthMode: "cookie",
                useHashRouting: false,
            }),
        });
    });
}

async function openResearchWorkspaceApp(page: Page): Promise<void> {
    await page.goto(APP_URLS.root);
    await expect(page.getByTestId("apps-heading")).toBeVisible();
    await page.getByTestId("app-card-research-workspace").click();
    await expect(
        page.getByTestId("shell-tab-research-workspace"),
    ).toBeVisible();
}

async function openResearchWorkspace(page: Page): Promise<void> {
    await openResearchWorkspaceApp(page);
    await expect(
        page.locator('[data-test="secsearch-root"]:visible'),
    ).toBeVisible();
    await expect(page.getByTestId("widget-loading")).toHaveCount(0);
}

async function selectInstrumentAndVerifyResearchFlow(
    page: Page,
): Promise<void> {
    const securitySearch = page.locator('[data-test="secsearch-root"]:visible');
    const creditRatings = page.locator('[data-test="credrat-root"]:visible');
    const researchExposure = page.locator('[data-test="pfexpo-root"]:visible');
    const instrumentButton = securitySearch.getByTestId(
        "secsearch-select-instrument-001",
    );
    await expect(instrumentButton).toBeVisible({ timeout: 15000 });
    await instrumentButton.locator("button").click();
    await expect(
        securitySearch.getByTestId("secsearch-selected"),
    ).toContainText("Alpha Holdings");
    await expect(creditRatings.getByTestId("credrat-rating")).toContainText(
        "AA-",
        { timeout: 15000 },
    );
    await expect(researchExposure.getByTestId("pfexpo-weight")).toContainText(
        "2.4%",
        { timeout: 15000 },
    );
}

async function fetchCatalogue(page: Page): Promise<CatalogueResponse> {
    return page.evaluate(async () => {
        const response = await fetch("/api/catalogues/development");
        if (!response.ok) {
            throw new Error(`Catalogue read failed: ${response.status}`);
        }
        return (await response.json()) as CatalogueResponse;
    });
}

test.describe("autonomous widget releases", () => {
    test.describe.configure({ timeout: 180000 });

    test.beforeEach(async ({ page }) => {
        await useDeployedCatalogueRuntime(page);
    });

    test("serves the research workflow from the active immutable release assets", async ({
        page,
        authorizePage,
    }) => {
        const remoteRequests: string[] = [];
        page.on("request", (request) => {
            if (request.url().includes("/remoteEntry.js")) {
                remoteRequests.push(request.url());
            }
        });

        await page.goto(APP_URLS.root);
        await authorizePage.signInAs("analyst");
        await openResearchWorkspace(page);
        await fetchCatalogue(page);
        await selectInstrumentAndVerifyResearchFlow(page);

        const catalogue = await fetchCatalogue(page);
        expect(catalogue.environment).toBe("development");
        expect(catalogue.catalogueRevision).toBe(1);
        expect(
            catalogue.entries.find(
                (entry) => entry.widgetType === "security-search",
            ),
        ).toMatchObject({
            projectId: "issuer-research",
            releaseId: "issuer-research-1.2.0",
            version: "1.2.0",
            disabled: false,
        });
        expect(remoteRequests).toEqual(
            expect.arrayContaining([
                "http://localhost:4300/releases/widgets/issuer-research/security-search/1.2.0/remoteEntry.js",
                "http://localhost:4300/releases/widgets/issuer-research/credit-ratings/1.2.0/remoteEntry.js",
                "http://localhost:4300/releases/widgets/portfolio-exposure/portfolio-exposure/1.1.0/remoteEntry.js",
            ]),
        );
        expect(
            remoteRequests.some((url) => url.includes(":4209/")),
        ).toBeFalsy();
    });

    test("promotes and rolls back one project without touching another project or the host", async ({
        page,
        authorizePage,
    }) => {
        await page.goto(APP_URLS.root);
        await authorizePage.signInAs("analyst");
        await expect(page.getByTestId("apps-heading")).toBeVisible();

        const promoteStartedAt = DateService.nowMillis();
        const result = await page.evaluate(async () => {
            const pointerResponse = await fetch(
                "/api/environments/development/pointers",
            );
            const pointers = (await pointerResponse.json()) as {
                pointers: PointerResponse[];
            };
            const promoteResponse = await fetch(
                "/api/environments/development/pointers/issuer-research",
                {
                    method: "PUT",
                    headers: { "content-type": "application/json" },
                    body: JSON.stringify({
                        expectedRevision: 1,
                        releaseId: "issuer-research-1.3.0",
                        reason: "Pilot promotion",
                    }),
                },
            );
            const promoted =
                (await promoteResponse.json()) as PointerMutationResponse;
            const staleResponse = await fetch(
                "/api/environments/development/pointers/issuer-research",
                {
                    method: "PUT",
                    headers: { "content-type": "application/json" },
                    body: JSON.stringify({
                        expectedRevision: 1,
                        releaseId: "issuer-research-1.2.0",
                    }),
                },
            );
            const deniedResponse = await fetch(
                "/api/environments/development/pointers/portfolio-exposure",
                {
                    method: "PUT",
                    headers: { "content-type": "application/json" },
                    body: JSON.stringify({
                        expectedRevision: 1,
                        releaseId: "portfolio-exposure-1.1.0",
                    }),
                },
            );
            const portfolioResponse = await fetch(
                "/api/environments/development/pointers/portfolio-exposure",
            );
            const portfolio =
                (await portfolioResponse.json()) as PointerResponse;
            const catalogueResponse = await fetch(
                "/api/catalogues/development",
            );
            const catalogue =
                (await catalogueResponse.json()) as CatalogueResponse;
            return {
                pointers: pointers.pointers,
                promoteStatus: promoteResponse.status,
                promoted,
                staleStatus: staleResponse.status,
                deniedStatus: deniedResponse.status,
                portfolio,
                catalogue,
            };
        });

        expect(result.pointers).toHaveLength(3);
        expect(result.promoteStatus).toBe(200);
        expect(result.promoted.pointer).toMatchObject({
            projectId: "issuer-research",
            releaseId: "issuer-research-1.3.0",
            revision: 2,
            previousReleaseId: "issuer-research-1.2.0",
        });
        expect(result.promoted.catalogueRevision).toBe(2);
        expect(result.staleStatus).toBe(409);
        expect(result.deniedStatus).toBe(403);
        expect(result.portfolio).toMatchObject({
            releaseId: "portfolio-exposure-1.1.0",
            revision: 1,
        });
        expect(
            result.catalogue.entries.find(
                (entry) => entry.widgetType === "security-search",
            )?.version,
        ).toBe("1.3.0");
        expect(
            result.catalogue.entries.find(
                (entry) => entry.widgetType === "portfolio-exposure",
            )?.version,
        ).toBe("1.1.0");

        const promotedRemoteRequests: string[] = [];
        page.on("request", (request) => {
            if (request.url().includes("security-search/1.3.0/")) {
                promotedRemoteRequests.push(request.url());
            }
        });
        await openResearchWorkspace(page);
        await selectInstrumentAndVerifyResearchFlow(page);
        expect(promotedRemoteRequests).toEqual(
            expect.arrayContaining([
                "http://localhost:4300/releases/widgets/issuer-research/security-search/1.3.0/remoteEntry.js",
            ]),
        );
        console.log(
            `[pilot-measurement] releaseLeadTimeMs=${Math.round(DateService.nowMillis() - promoteStartedAt)}`,
        );

        const rollbackStartedAt = DateService.nowMillis();
        const rollback = await page.evaluate(async () => {
            const response = await fetch(
                "/api/environments/development/pointers/issuer-research/rollback",
                {
                    method: "POST",
                    headers: { "content-type": "application/json" },
                    body: JSON.stringify({
                        expectedRevision: 2,
                        failedReleaseId: "issuer-research-1.3.0",
                        reason: "Simulated smoke test failure",
                    }),
                },
            );
            const body = (await response.json()) as PointerMutationResponse;
            const portfolioResponse = await fetch(
                "/api/environments/development/pointers/portfolio-exposure",
            );
            const portfolio =
                (await portfolioResponse.json()) as PointerResponse;
            return { status: response.status, body, portfolio };
        });
        expect(rollback.status).toBe(200);
        expect(rollback.body.pointer).toMatchObject({
            releaseId: "issuer-research-1.2.0",
            revision: 3,
            previousReleaseId: "issuer-research-1.3.0",
        });
        expect(rollback.body.catalogueRevision).toBe(3);
        expect(rollback.portfolio).toMatchObject({
            releaseId: "portfolio-exposure-1.1.0",
            revision: 1,
        });

        await page.goto(APP_URLS.root);
        await openResearchWorkspace(page);
        await selectInstrumentAndVerifyResearchFlow(page);
        const rolledBackCatalogue = await fetchCatalogue(page);
        expect(rolledBackCatalogue.catalogueRevision).toBe(3);
        expect(
            rolledBackCatalogue.entries.find(
                (entry) => entry.widgetType === "security-search",
            )?.version,
        ).toBe("1.2.0");
        console.log(
            `[pilot-measurement] rollbackTimeMs=${Math.round(DateService.nowMillis() - rollbackStartedAt)}`,
        );
    });

    test("filters restricted widgets from the viewer catalogue snapshot", async ({
        page,
        authorizePage,
    }) => {
        await page.goto(APP_URLS.root);
        await authorizePage.signInAs("viewer");
        await expect(page.getByTestId("apps-heading")).toBeVisible();

        const catalogue = await fetchCatalogue(page);
        const widgetTypes = catalogue.entries.map((entry) => entry.widgetType);
        expect(widgetTypes).toContain("security-search");
        expect(widgetTypes).not.toContain("credit-ratings");
        expect(widgetTypes).not.toContain("portfolio-exposure");
        expect(
            catalogue.entries.find(
                (entry) => entry.widgetType === "security-search",
            )?.version,
        ).toBe("1.2.0");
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
