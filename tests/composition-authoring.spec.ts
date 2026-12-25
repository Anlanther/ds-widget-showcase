import type { Page } from "@playwright/test";
import { DateService } from "../libs/date-service/src/index";
import { expect, test } from "./fixtures/app-fixture";
import { APP_URLS } from "./models/url.model";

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
    readonly definition?: {
        readonly workflowId?: string;
        readonly workspaces?: readonly {
            readonly key?: string;
            readonly placements?: readonly unknown[];
        }[];
    };
}

interface CatalogueSearchResponse {
    readonly entries?: readonly { readonly widgetType?: string }[];
}

interface ApiResult<T> {
    readonly status: number;
    readonly body: T;
}

async function fetchApi<T>(
    page: Page,
    url: string,
    init?: RequestInit,
): Promise<ApiResult<T>> {
    return page.evaluate(
        async ({ url: target, init: requestInit }) => {
            const response = await fetch(target, requestInit);
            return {
                status: response.status,
                body: (await response.json()) as unknown,
            };
        },
        { url, init },
    ) as Promise<ApiResult<T>>;
}

test.describe("composition authoring", () => {
    test.describe.configure({ timeout: 180000 });

    test("workflow maintainers author, export, import and promote a multi-domain composition without widget release rights", async ({
        page,
        authorizePage,
    }) => {
        await page.goto(APP_URLS.root);
        await authorizePage.signInAs("analyst");
        await expect(page.getByTestId("apps-heading")).toBeVisible();

        await page.getByTestId("shell-tab-compositions").click();
        await expect(page.getByTestId("composer-heading")).toBeVisible();
        await expect(page.getByTestId("composer-summary")).toContainText(
            "11 shared compositions",
        );

        const composeStartedAt = DateService.nowMillis();
        await page.getByTestId("composer-edit-research-task-routing").click();
        const editor = page.getByTestId("compedit-root");
        await expect(editor).toBeVisible();
        await expect(
            editor.getByTestId("compedit-workflow-id").locator("input"),
        ).toHaveValue("research-task-routing");
        await expect(editor.getByTestId("compedit-publication")).toContainText(
            "Published revision 1 in development",
        );

        await editor
            .getByTestId("compedit-workspace-select")
            .getByRole("button", { name: "Routing" })
            .click();
        await editor
            .getByTestId("compcat-search")
            .locator("input")
            .fill("exposure");
        await expect(
            editor.getByTestId("compcat-result-portfolio-exposure"),
        ).toBeVisible();
        const addExposure = editor.getByTestId(
            "compcat-add-portfolio-exposure",
        );
        await expect(addExposure).toBeEnabled();
        await addExposure.click();
        await expect(
            editor.getByTestId("compedit-placement-count"),
        ).toContainText("3 widget placements");

        await editor.getByTestId("compedit-save").click();
        await expect(page.getByTestId("composer-status")).toContainText(
            "Saved research-task-routing revision 2",
        );
        await expect(editor.getByTestId("compedit-unpublished")).toBeVisible();

        await editor
            .getByTestId("compedit-publish-reason")
            .locator("input")
            .fill("Add exposure to routing workspace");
        await editor.getByTestId("compedit-publish").click();
        await expect(page.getByTestId("composer-status")).toContainText(
            "Published research-task-routing revision 2 to development (publication 2)",
        );
        await expect(editor.getByTestId("compedit-publication")).toContainText(
            "Published revision 2 in development",
        );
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

        await page.getByTestId("composer-export-research-task-routing").click();
        const exportDialog = page.getByRole("dialog", {
            name: "Export composition",
        });
        await expect(exportDialog).toBeVisible();
        await expect(exportDialog.getByTestId("compexp-textarea")).toHaveValue(
            /composition-export/,
        );
        const exportText = await exportDialog
            .getByTestId("compexp-textarea")
            .inputValue();
        const exported = JSON.parse(exportText) as ExportResponse;
        expect(exported.kind).toBe("composition-export");
        expect(exported.exportVersion).toBe(1);
        expect(exported.workflowId).toBe("research-task-routing");
        await exportDialog.getByTestId("compexp-close").click();

        await page.getByTestId("composer-import").click();
        const importDialog = page.getByRole("dialog", {
            name: "Import composition",
        });
        await expect(importDialog).toBeVisible();
        await importDialog
            .getByTestId("compimp-textarea")
            .fill(JSON.stringify(exported));
        await importDialog.getByTestId("compimp-submit").click();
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

        const disable = await fetchApi<{
            readonly error?: string;
        }>(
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
