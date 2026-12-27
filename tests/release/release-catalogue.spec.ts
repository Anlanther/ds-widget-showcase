import { DateService } from "../../libs/date-service/src/index";
import { expect, test } from "../fixtures/app-fixture";
import type {
    CatalogueResponse,
    PointerMutationResponse,
    PointerResponse,
} from "../models/release.model";
import { APP_URLS } from "../models/url.model";
import {
    fetchCatalogue,
    openResearchWorkspace,
    selectInstrumentAndVerifyResearchFlow,
    useDeployedCatalogueRuntime,
} from "./release-context";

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
});
