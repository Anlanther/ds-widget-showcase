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

export async function openCoreDashboardApp(page: Page): Promise<void> {
    await page.goto(APP_URLS.root);
    await expect(page.getByTestId("apps-heading")).toBeVisible();
    await page.getByTestId("apps-grid").getByTestId("app-card-core-dashboard").click();
    await expect(page.getByTestId("shell-tab-core-dashboard")).toBeVisible();
}

export async function openCoreDashboard(page: Page): Promise<void> {
    await openCoreDashboardApp(page);
    await page.getByTestId("wsidebar-nav-typical-dashboard").click();
    await expect(page.getByTestId("grid-demo-root")).toBeVisible();
    await expect(
        page.getByTestId("grid-demo-root").locator(".ag-row").first(),
    ).toBeVisible({ timeout: 15000 });
    await expect(page.getByTestId("wframe-loading")).toHaveCount(0);
}

export async function verifyCoreDashboardWidgets(page: Page): Promise<void> {
    await expect(
        page.locator('[data-test="cfilter-root"]:visible'),
    ).toBeVisible();
    await expect(
        page.locator('[data-test="grid-demo-root"]:visible'),
    ).toBeVisible();
    const chart = page.locator('[data-test="chart-demo-root"]:visible');
    await expect(chart).toHaveCount(1);
    await expect(chart.locator(".highcharts-root")).toBeVisible({
        timeout: 20000,
    });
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
