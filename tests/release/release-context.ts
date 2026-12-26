import { expect, type Page } from "@playwright/test";
import { APP_URLS } from "../models/url.model";
import type { CatalogueResponse } from "../models/release.model";

export async function useDeployedCatalogueRuntime(page: Page): Promise<void> {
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

export async function openResearchWorkspaceApp(page: Page): Promise<void> {
    await page.goto(APP_URLS.root);
    await expect(page.getByTestId("apps-heading")).toBeVisible();
    await page.getByTestId("app-card-research-workspace").click();
    await expect(
        page.getByTestId("shell-tab-research-workspace"),
    ).toBeVisible();
}

export async function openResearchWorkspace(page: Page): Promise<void> {
    await openResearchWorkspaceApp(page);
    await expect(
        page.locator('[data-test="secsearch-root"]:visible'),
    ).toBeVisible();
    await expect(page.getByTestId("widget-loading")).toHaveCount(0);
}

export async function selectInstrumentAndVerifyResearchFlow(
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

export async function fetchCatalogue(page: Page): Promise<CatalogueResponse> {
    return page.evaluate(async () => {
        const response = await fetch("/api/catalogues/development");
        if (!response.ok) {
            throw new Error(`Catalogue read failed: ${response.status}`);
        }
        return (await response.json()) as CatalogueResponse;
    });
}
