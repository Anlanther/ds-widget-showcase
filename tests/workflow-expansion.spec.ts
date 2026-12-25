import type { Page } from "@playwright/test";
import { expect, test } from "./fixtures/app-fixture";
import { APP_URLS } from "./models/url.model";
import { waitForWidgetRemotes } from "./utils/remotes";

interface PublishedCompositionsResponse {
    readonly compositions?: readonly {
        readonly workflowId?: string;
        readonly revision?: number;
        readonly publication?: {
            readonly publicationRevision?: number;
            readonly definitionRevision?: number;
        };
    }[];
}

interface ProjectSummaryResponse {
    readonly projects?: readonly {
        readonly projectId?: string;
        readonly workflowMaintainer?: boolean;
    }[];
}

const BATCH_45_APP_IDS = [
    "builtin:operational-risk",
    "builtin:regulatory-filings",
    "builtin:finance-ledger",
    "builtin:treasury-ops",
    "builtin:people-rewards",
    "builtin:data-catalog",
    "builtin:analytics-workbench",
    "builtin:case-management",
];

const BATCH_45_WORKFLOW_IDS = [
    "operational-risk",
    "regulatory-filings",
    "finance-ledger",
    "treasury-ops",
    "people-rewards",
    "data-catalog",
    "analytics-workbench",
    "case-management",
];

async function fetchJson<T>(page: Page, url: string): Promise<T> {
    return page.evaluate(async (target) => {
        const response = await fetch(target);
        if (!response.ok) {
            throw new Error(`GET ${target} failed: ${response.status}`);
        }
        return (await response.json()) as unknown;
    }, url) as Promise<T>;
}

test.describe("Batch 4 and 5 workflow expansion", () => {
    test.describe.configure({ timeout: 180000 });

    test.beforeAll(async () => {
        await waitForWidgetRemotes();
    });

    test("analyst opens a Batch 4 workflow with cross-domain subscribers and workspace switching", async ({
        page,
        authorizePage,
    }) => {
        await page.goto(APP_URLS.root);
        await authorizePage.signInAs("analyst");
        await expect(page.getByTestId("apps-heading")).toBeVisible();

        const appIds = await page.evaluate(async () => {
            const response = await fetch("/api/apps");
            const apps = (await response.json()) as readonly {
                readonly id: string;
            }[];
            return apps.map((app) => app.id);
        });
        expect(appIds).toEqual(
            expect.arrayContaining(BATCH_45_APP_IDS),
        );

        await expect(
            page.getByTestId("app-card-operational-risk"),
        ).toBeVisible();
        await page.getByTestId("app-card-operational-risk").click();
        await expect(
            page.getByTestId("shell-tab-operational-risk"),
        ).toBeVisible();
        await expect(
            page.locator('[data-test="secsearch-root"]:visible'),
        ).toBeVisible();
        await expect(page.getByTestId("widget-loading")).toHaveCount(0);

        const securitySearch = page.locator(
            '[data-test="secsearch-root"]:visible',
        );
        const creditRatings = page.locator('[data-test="credrat-root"]:visible');
        const exposure = page.locator('[data-test="pfexpo-root"]:visible');
        await securitySearch
            .getByTestId("secsearch-select-instrument-001")
            .locator("button")
            .click();
        await expect(creditRatings.getByTestId("credrat-rating")).toContainText(
            "AA-",
            { timeout: 15000 },
        );
        await expect(exposure.getByTestId("pfexpo-weight")).toContainText(
            "2.4%",
            { timeout: 15000 },
        );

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
        await expect(page.getByTestId("widget-loading")).toHaveCount(0);
    });

    test("analyst authors a Batch 4 workflow while workflow maintainer access stays separate from widget releases", async ({
        page,
        authorizePage,
    }) => {
        await page.goto(APP_URLS.root);
        await authorizePage.signInAs("analyst");
        await expect(page.getByTestId("apps-heading")).toBeVisible();

        const projects = await fetchJson<ProjectSummaryResponse>(
            page,
            "/api/projects",
        );
        expect(
            projects.projects?.find(
                (project) => project.projectId === "operational-risk",
            )?.workflowMaintainer,
        ).toBe(true);
        expect(
            projects.projects?.find(
                (project) => project.projectId === "analytics-workbench",
            )?.workflowMaintainer,
        ).toBe(true);

        await page.getByTestId("shell-tab-compositions").click();
        await expect(page.getByTestId("composer-heading")).toBeVisible();
        await expect(page.getByTestId("composer-summary")).toContainText(
            "11 shared compositions",
        );
        await page.getByTestId("composer-edit-operational-risk").click();
        const editor = page.getByTestId("compedit-root");
        await expect(editor).toBeVisible();
        await expect(editor.getByTestId("compedit-publication")).toContainText(
            "Published revision 1 in development",
        );

        await editor
            .getByTestId("compedit-workspace-select")
            .getByRole("button", { name: "Incidents" })
            .click();
        await editor
            .getByTestId("compcat-search")
            .locator("input")
            .fill("security");
        await expect(
            editor.getByTestId("compcat-result-security-search"),
        ).toBeVisible();
        const addSecuritySearch = editor.getByTestId(
            "compcat-add-security-search",
        );
        await expect(addSecuritySearch).toBeEnabled();
        await addSecuritySearch.click();
        await expect(
            editor.getByTestId("compedit-placement-count"),
        ).toContainText("4 widget placements");

        await editor.getByTestId("compedit-save").click();
        await expect(page.getByTestId("composer-status")).toContainText(
            "Saved operational-risk revision 2",
        );
        await editor
            .getByTestId("compedit-publish-reason")
            .locator("input")
            .fill("Expand incident triage with security search");
        await editor.getByTestId("compedit-publish").click();
        await expect(page.getByTestId("composer-status")).toContainText(
            "Published operational-risk revision 2 to development (publication 2)",
        );

        const published = await fetchJson<PublishedCompositionsResponse>(
            page,
            "/api/environments/development/compositions",
        );
        const workflowIds = (published.compositions ?? []).map(
            (composition) => composition.workflowId,
        );
        expect(workflowIds).toEqual(
            expect.arrayContaining(BATCH_45_WORKFLOW_IDS),
        );
        expect(
            published.compositions?.find(
                (composition) => composition.workflowId === "operational-risk",
            )?.publication,
        ).toMatchObject({
            definitionRevision: 2,
            publicationRevision: 2,
        });
    });
});
