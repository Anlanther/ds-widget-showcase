import { DateService } from "../../libs/date-service/src/index";
import { expect, test } from "../fixtures/app-fixture";
import { APP_URLS } from "../models/url.model";
import { fetchApi } from "../utils/backend";

interface PublicationResponse {
    readonly workflowId?: string;
    readonly definitionRevision?: number;
    readonly publicationRevision?: number;
    readonly catalogueRevision?: number;
}

interface PublishedCompositionsResponse {
    readonly compositions?: readonly {
        readonly workflowId?: string;
        readonly revision?: number;
        readonly publication?: PublicationResponse;
    }[];
}

interface ExportResponse {
    readonly kind?: string;
    readonly exportVersion?: number;
    readonly workflowId?: string;
}

interface CatalogueSearchResponse {
    readonly entries?: readonly { readonly widgetType?: string }[];
}

interface ProjectSummaryResponse {
    readonly projects?: readonly {
        readonly projectId?: string;
        readonly workflowMaintainer?: boolean;
    }[];
}

test.describe("composition authoring", () => {
    test.describe.configure({ timeout: 180000 });

    test("admins author, export, import and promote a multi-domain composition", async ({
        page,
        authorizePage,
        compositionsPage,
    }) => {
        await page.goto(APP_URLS.root);
        await authorizePage.signInAs("admin");
        await expect(page.getByTestId("apps-heading")).toBeVisible();

        await page.getByTestId("shell-tab-compositions").click();
        await expect(page.getByTestId("composer-heading")).toBeVisible();
        await expect(page.getByTestId("composer-summary")).toContainText(
            "17 apps, 12 shared compositions",
        );
        await expect(page.getByTestId("composer-app-orders")).toBeVisible();
        await expect(
            page.getByTestId("composer-no-composition-orders"),
        ).toContainText("No composition yet");
        await page.getByTestId("composer-create-app-orders").click();
        await expect(
            page.getByTestId("compedit-workflow-id").locator("input"),
        ).toHaveValue("orders");

        const composeStartedAt = DateService.nowMillis();
        const editor = await compositionsPage.edit("research-task-routing");
        await expect(
            editor.root.getByTestId("compedit-workflow-id").locator("input"),
        ).toHaveValue("research-task-routing");
        await expect(
            editor.root.getByTestId("compedit-publication"),
        ).toContainText("Published revision 1 in development");

        await editor.selectWorkspace("Routing");
        await editor.addWidget("exposure", "portfolio-exposure");
        await expect(
            editor.root.getByTestId("compedit-placement-count"),
        ).toContainText("3 widget placements");

        await editor.save();
        await expect(page.getByTestId("composer-status")).toContainText(
            "Saved research-task-routing revision 2",
        );
        await expect(
            editor.root.getByTestId("compedit-unpublished"),
        ).toBeVisible();
        await editor.publish(
            "research-task-routing",
            2,
            "Add exposure to routing workspace",
        );
        await expect(
            editor.root.getByTestId("compedit-publication"),
        ).toContainText("Published revision 2 in development");
        console.log(
            `[pilot-measurement] timeToComposeWorkspaceMs=${Math.round(DateService.nowMillis() - composeStartedAt)}`,
        );

        const published = await fetchApi<PublishedCompositionsResponse>(
            page,
            "/api/environments/development/compositions",
        );
        expect(published.status).toBe(200);
        const publishedDefinition = published.body.compositions?.find(
            (item) => item.workflowId === "research-task-routing",
        );
        expect(publishedDefinition?.revision).toBe(2);
        expect(publishedDefinition?.publication).toMatchObject({
            workflowId: "research-task-routing",
            definitionRevision: 2,
            publicationRevision: 2,
        });

        const exported = JSON.parse(
            (await compositionsPage.export("research-task-routing")).text,
        ) as ExportResponse;
        expect(exported.kind).toBe("composition-export");
        expect(exported.exportVersion).toBe(1);
        expect(exported.workflowId).toBe("research-task-routing");

        await compositionsPage.importComposition(exported);
        await expect(page.getByTestId("composer-status")).toContainText(
            "Import unchanged for research-task-routing revision 2",
        );

        const staleImport = await fetchApi<{ readonly error?: string }>(
            page,
            "/api/compositions/import",
            {
                method: "POST",
                headers: { "content-type": "application/json" },
                body: JSON.stringify({
                    document: exported,
                    expectedRevision: 1,
                }),
            },
        );
        expect(staleImport.status).toBe(409);
    });

    test("workflow maintainers retain composition API access without widget release rights", async ({
        page,
        authorizePage,
    }) => {
        await page.goto(APP_URLS.root);
        await authorizePage.signInAs("analyst");
        await expect(page.getByTestId("apps-heading")).toBeVisible();
        await expect(page.getByTestId("shell-tab-compositions")).toHaveCount(0);
        await expect(
            page.getByTestId("shell-tab-widget-lifecycle"),
        ).toHaveCount(0);

        const projects = await fetchApi<ProjectSummaryResponse>(
            page,
            "/api/projects",
        );
        expect(projects.status).toBe(200);
        expect(
            projects.body.projects?.find(
                (project) => project.projectId === "research-task-routing",
            )?.workflowMaintainer,
        ).toBe(true);

        const releasePromotion = await fetchApi<{ readonly error?: string }>(
            page,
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
        expect(releasePromotion.status).toBe(403);
    });

    test("rejects unavailable and invalid references before a partial publish", async ({
        page,
        authorizePage,
    }) => {
        await page.goto(APP_URLS.root);
        await authorizePage.signInAs("admin");
        await expect(page.getByTestId("apps-heading")).toBeVisible();

        const catalogue = await fetchApi<{
            readonly catalogueRevision?: number;
        }>(page, "/api/catalogues/development");
        expect(catalogue.status).toBe(200);
        const catalogueRevision = catalogue.body.catalogueRevision ?? 0;

        const disable = await fetchApi<{ readonly error?: string }>(
            page,
            "/api/environments/development/disabled-widgets/portfolio-exposure",
            {
                method: "PUT",
                headers: { "content-type": "application/json" },
                body: JSON.stringify({
                    disabled: true,
                    expectedCatalogueRevision: catalogueRevision,
                    reason: "Maintenance window",
                }),
            },
        );
        expect(disable.status).toBe(200);

        const before = await fetchApi<PublishedCompositionsResponse>(
            page,
            "/api/environments/development/compositions",
        );
        const beforePublication = before.body.compositions?.find(
            (item) => item.workflowId === "client-reporting",
        )?.publication;
        expect(beforePublication?.publicationRevision).toBe(1);

        const denied = await fetchApi<{
            readonly error?: string;
            readonly details?: readonly string[];
        }>(
            page,
            "/api/environments/development/compositions/client-reporting",
            {
                method: "PUT",
                headers: { "content-type": "application/json" },
                body: JSON.stringify({
                    expectedRevision: 1,
                    expectedPublicationRevision: 1,
                    reason: "Should fail",
                }),
            },
        );
        expect(denied.status).toBe(400);
        expect(denied.body.error).toContain("unavailable");
        expect(
            denied.body.details?.some((error) =>
                error.includes("portfolio-exposure"),
            ),
        ).toBe(true);

        const after = await fetchApi<PublishedCompositionsResponse>(
            page,
            "/api/environments/development/compositions",
        );
        const afterPublication = after.body.compositions?.find(
            (item) => item.workflowId === "client-reporting",
        )?.publication;
        expect(afterPublication?.publicationRevision).toBe(1);
        expect(afterPublication?.definitionRevision).toBe(1);

        const invalidWrite = await fetchApi<{
            readonly error?: string;
            readonly details?: readonly string[];
        }>(page, "/api/compositions/research-task-routing", {
            method: "PUT",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({
                expectedRevision: 1,
                definition: {
                    schemaVersion: 1,
                    workflowId: "research-task-routing",
                    appId: "builtin:research-task-routing",
                    ownerProjectId: "research-task-routing",
                    workspaces: [
                        {
                            key: "screening",
                            widgetTypes: [
                                "security-search",
                                "credit-ratings",
                                "missing-widget",
                            ],
                            placements: [
                                {
                                    placementId:
                                        "b1000000-0000-4000-8000-000000000001",
                                    widgetType: "security-search",
                                    x: 0,
                                    y: 0,
                                    cols: 4,
                                    rows: 5,
                                },
                                {
                                    placementId:
                                        "b1000000-0000-4000-8000-000000000002",
                                    widgetType: "credit-ratings",
                                    x: 4,
                                    y: 0,
                                    cols: 4,
                                    rows: 5,
                                },
                                {
                                    placementId:
                                        "b1000000-0000-4000-8000-000000000003",
                                    widgetType: "missing-widget",
                                    x: 8,
                                    y: 0,
                                    cols: 4,
                                    rows: 5,
                                },
                            ],
                            requiredLinks: [
                                {
                                    message: "research.instrument-selected.v1",
                                    publisher: "security-search",
                                    subscribers: ["credit-ratings"],
                                },
                            ],
                        },
                    ],
                },
            }),
        });
        expect(invalidWrite.status).toBe(400);
        expect(invalidWrite.body.error).toContain("missing-widget");
    });

    test("filters catalogue discovery and composition writes by session access", async ({
        page,
        authorizePage,
    }) => {
        await page.goto(APP_URLS.root);
        await authorizePage.signInAs("viewer");
        await expect(page.getByTestId("apps-heading")).toBeVisible();

        const search = await fetchApi<CatalogueSearchResponse>(
            page,
            "/api/catalogues/development/search?q=",
        );
        expect(search.status).toBe(200);
        const visibleTypes = (search.body.entries ?? []).map(
            (entry) => entry.widgetType,
        );
        expect(visibleTypes).toContain("security-search");
        expect(visibleTypes).not.toContain("credit-ratings");
        expect(visibleTypes).not.toContain("portfolio-exposure");

        const filteredSearch = await fetchApi<CatalogueSearchResponse>(
            page,
            "/api/catalogues/development/search?publishes=research.instrument-selected.v1",
        );
        expect(filteredSearch.status).toBe(200);
        expect(
            (filteredSearch.body.entries ?? []).map(
                (entry) => entry.widgetType,
            ),
        ).toEqual(["security-search"]);

        const viewerWrite = await fetchApi<{ readonly error?: string }>(
            page,
            "/api/compositions/client-reporting",
            {
                method: "PUT",
                headers: { "content-type": "application/json" },
                body: JSON.stringify({
                    expectedRevision: 1,
                    definition: {},
                }),
            },
        );
        expect(viewerWrite.status).toBe(403);
    });
});
