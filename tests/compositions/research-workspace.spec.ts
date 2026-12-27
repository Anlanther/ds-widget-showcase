import { expect, test } from "../fixtures/app-fixture";
import { APP_URLS } from "../models/url.model";
import { fetchApi } from "../utils/backend";
import { waitForWidgetRemotes } from "../utils/remotes";

interface CompositionResponse {
    readonly revision?: number;
    readonly appId?: string;
    readonly workflowId?: string;
    readonly workspaces?: readonly {
        readonly placements?: readonly unknown[];
        readonly requiredLinks?: readonly { readonly message?: string }[];
    }[];
}

test.describe("research workspace composition", () => {
    test.describe.configure({ timeout: 180000 });

    test.beforeAll(async () => {
        await waitForWidgetRemotes();
    });

    test("updates authorised subscribers in one private research app", async ({
        page,
        authorizePage,
    }) => {
        await page.goto(APP_URLS.root);
        await authorizePage.signInAs("analyst");
        await expect(page.getByTestId("apps-heading")).toBeVisible();

        await page.getByTestId("app-card-portfolio-desk").click();
        await expect(
            page.getByTestId("shell-tab-portfolio-desk"),
        ).toBeVisible();
        const deskExposure = page.locator('[data-test="pfexpo-root"]:visible');
        await expect(deskExposure.getByTestId("pfexpo-empty")).toBeVisible();
        await expect(deskExposure.getByText("2.4%")).toHaveCount(0);

        await page.getByTestId("shell-tab-apps").click();
        await page.getByTestId("app-card-research-workspace").click();
        await expect(
            page.getByTestId("shell-tab-research-workspace"),
        ).toBeVisible();
        await expect(
            page.locator('[data-test="secsearch-root"]:visible'),
        ).toBeVisible();
        await expect(page.getByTestId("widget-loading")).toHaveCount(0);

        const creditRatings = page.locator(
            '[data-test="credrat-root"]:visible',
        );
        const researchExposure = page.locator(
            '[data-test="pfexpo-root"]:visible',
        );
        await expect(creditRatings.getByTestId("credrat-empty")).toBeVisible();
        await expect(
            researchExposure.getByTestId("pfexpo-empty"),
        ).toBeVisible();

        const securitySearch = page.locator(
            '[data-test="secsearch-root"]:visible',
        );
        const instrumentButton = securitySearch.getByTestId(
            "secsearch-select-instrument-001",
        );
        await expect(instrumentButton).toBeVisible({ timeout: 15000 });
        await securitySearch
            .getByTestId("secsearch-query")
            .locator("input")
            .fill("Alpha");
        await instrumentButton.locator("button").click();

        await expect(
            securitySearch.getByTestId("secsearch-selected"),
        ).toContainText("Alpha Holdings");
        await expect(
            creditRatings.getByTestId("credrat-instrument"),
        ).toContainText("Alpha Holdings", { timeout: 15000 });
        await expect(creditRatings.getByTestId("credrat-rating")).toContainText(
            "AA-",
        );
        await expect(
            creditRatings.getByTestId("credrat-outlook"),
        ).toContainText("stable");
        await expect(
            researchExposure.getByTestId("pfexpo-instrument"),
        ).toContainText("Alpha Holdings", { timeout: 15000 });
        await expect(
            researchExposure.getByTestId("pfexpo-weight"),
        ).toContainText("2.4%");
        await expect(
            researchExposure.getByTestId("pfexpo-portfolio"),
        ).toContainText("Core Equity Model");

        await page.getByTestId("shell-tab-portfolio-desk").click();
        const deskExposureAfterSelection = page.locator(
            '[data-test="pfexpo-root"]:visible',
        );
        await expect(
            deskExposureAfterSelection.getByTestId("pfexpo-empty"),
        ).toBeVisible();
        await expect(deskExposureAfterSelection.getByText("2.4%")).toHaveCount(
            0,
        );
        await expect(
            deskExposureAfterSelection.getByText("Alpha Holdings"),
        ).toHaveCount(0);
    });

    test("reads the seeded shared composition and rejects stale or invalid writes", async ({
        page,
        authorizePage,
    }) => {
        await page.goto(APP_URLS.root);
        await authorizePage.signInAs("admin");
        await expect(page.getByTestId("apps-heading")).toBeVisible();

        const composition = await fetchApi<CompositionResponse>(
            page,
            "/api/compositions/research-workspace",
        );
        expect(composition.status).toBe(200);
        expect(composition.body.workflowId).toBe("research-workspace");
        expect(composition.body.appId).toBe("builtin:research-workspace");
        expect(composition.body.revision).toBe(1);
        expect(composition.body.workspaces?.[0]?.placements).toHaveLength(3);
        expect(
            composition.body.workspaces?.[0]?.requiredLinks?.[0]?.message,
        ).toBe("research.instrument-selected.v1");

        const definition = composition.body;
        const staleStatus = await fetchApi<CompositionResponse>(
            page,
            "/api/compositions/research-workspace",
            {
                method: "PUT",
                headers: { "content-type": "application/json" },
                body: JSON.stringify({
                    expectedRevision: 0,
                    definition,
                }),
            },
        );
        expect(staleStatus.status).toBe(409);

        const promoted = await fetchApi<CompositionResponse>(
            page,
            "/api/compositions/research-workspace",
            {
                method: "PUT",
                headers: { "content-type": "application/json" },
                body: JSON.stringify({
                    expectedRevision: 1,
                    definition,
                }),
            },
        );
        expect(promoted.status).toBe(200);
        expect(promoted.body.revision).toBe(2);

        const invalidDefinition = {
            ...definition,
            workspaces: definition.workspaces?.map((workspace, index) =>
                index === 0
                    ? {
                          ...workspace,
                          widgetTypes: [
                              "security-search",
                              "credit-ratings",
                              "portfolio-exposure",
                              "missing-widget",
                          ],
                      }
                    : workspace,
            ),
        };
        const invalid = await fetchApi<CompositionResponse>(
            page,
            "/api/compositions/research-workspace",
            {
                method: "PUT",
                headers: { "content-type": "application/json" },
                body: JSON.stringify({
                    expectedRevision: 2,
                    definition: invalidDefinition,
                }),
            },
        );
        expect(invalid.status).toBe(400);
    });

    test("hides restricted widgets and the private portfolio app from the viewer persona", async ({
        page,
        authorizePage,
    }) => {
        await page.goto(APP_URLS.root);
        await authorizePage.signInAs("viewer");
        await expect(page.getByTestId("apps-heading")).toBeVisible();

        await expect(
            page.getByTestId("app-card-research-workspace"),
        ).toBeVisible();
        await expect(page.getByTestId("app-card-portfolio-desk")).toHaveCount(
            0,
        );

        const apps = await fetchApi<readonly { readonly id: string }[]>(
            page,
            "/api/apps",
        );
        const visibleAppIds = apps.body.map((app) => app.id);
        expect(visibleAppIds).toContain("builtin:research-workspace");
        expect(visibleAppIds).not.toContain("builtin:portfolio-desk");

        await page.getByTestId("app-card-research-workspace").click();
        await expect(
            page.locator('[data-test="secsearch-root"]:visible'),
        ).toBeVisible();
        await expect(page.getByTestId("widget-loading")).toHaveCount(0);
        await expect(page.locator('[data-test="credrat-root"]')).toHaveCount(0);
        await expect(page.locator('[data-test="pfexpo-root"]')).toHaveCount(0);

        const securitySearch = page.locator(
            '[data-test="secsearch-root"]:visible',
        );
        const instrumentButton = securitySearch.getByTestId(
            "secsearch-select-instrument-001",
        );
        await expect(instrumentButton).toBeVisible({ timeout: 15000 });
        await instrumentButton.locator("button").click();
        await expect(
            securitySearch.getByTestId("secsearch-selected"),
        ).toContainText("Alpha Holdings");
        await expect(page.getByText("AA-")).toHaveCount(0);
        await expect(page.getByText("2.4%")).toHaveCount(0);
        await expect(page.getByText("Core Equity Model")).toHaveCount(0);

        const viewerWrite = await fetchApi<{ readonly error?: string }>(
            page,
            "/api/compositions/research-workspace",
            {
                method: "PUT",
                headers: { "content-type": "application/json" },
                body: JSON.stringify({ expectedRevision: 1, definition: {} }),
            },
        );
        expect(viewerWrite.status).toBe(403);
    });
});
