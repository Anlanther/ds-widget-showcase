import { expect, test } from "../fixtures/app-fixture";
import { APP_URLS } from "../models/url.model";
import {
    fetchCatalogue,
    openCoreDashboard,
    useDeployedCatalogueRuntime,
    verifyCoreDashboardWidgets,
} from "./release-context";

test.describe("autonomous widget releases", () => {
    test.describe.configure({ timeout: 180000 });

    test.beforeEach(async ({ page }) => {
        await useDeployedCatalogueRuntime(page);
    });

    test("serves the core dashboard widgets from the active immutable release assets", async ({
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
        await authorizePage.signInAs("admin");
        await openCoreDashboard(page);
        await verifyCoreDashboardWidgets(page);

        const catalogue = await fetchCatalogue(page);
        expect(catalogue.environment).toBe("development");
        expect(catalogue.catalogueRevision).toBe(1);
        for (const widgetType of ["core-filter", "core-grid", "core-chart"]) {
            expect(
                catalogue.entries.find(
                    (entry) => entry.widgetType === widgetType,
                ),
            ).toMatchObject({
                projectId: "showcase-examples",
                releaseId: "showcase-examples-1.1.0",
                version: "1.1.0",
                disabled: false,
            });
        }
        expect(remoteRequests).toEqual(
            expect.arrayContaining([
                "http://localhost:4300/releases/widgets/showcase-examples/core-filter/1.1.0/remoteEntry.js",
                "http://localhost:4300/releases/widgets/showcase-examples/core-grid/1.1.0/remoteEntry.js",
                "http://localhost:4300/releases/widgets/showcase-examples/core-chart/1.1.0/remoteEntry.js",
            ]),
        );
        expect(
            remoteRequests.every((url) =>
                url.startsWith(
                    "http://localhost:4300/releases/widgets/showcase-examples/",
                ),
            ),
        ).toBe(true);
    });
});
