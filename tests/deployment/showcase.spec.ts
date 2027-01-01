import { expect, test } from "@playwright/test";
import { waitForWidgetRemotes } from "../utils/remotes";

const environment = process.env["DEPLOY_ENVIRONMENT"] ?? "github-pages";
const rawBasePath =
    process.env["DEPLOY_BASE_PATH"] ?? "/ds-widget-showcase/showcase/";
const basePath = rawBasePath.endsWith("/") ? rawBasePath : `${rawBasePath}/`;
const TEST_ORIGIN = "http://localhost:4174";
const SHOWCASE_DEPLOY_URL = `${TEST_ORIGIN}${basePath}`;

test.describe("showcase deployment artifact", () => {
    test.describe("github-pages", () => {
        test.skip(
            environment !== "github-pages",
            "Runs only for the github-pages environment.",
        );

        test.beforeAll(async () => {
            await waitForWidgetRemotes();
        });

        test("boots at the Pages base path and connects to local services", async ({
            page,
            request,
        }) => {
            const runtimeResponse = await request.get(
                `${SHOWCASE_DEPLOY_URL}runtime-config.json`,
            );
            expect(runtimeResponse.ok()).toBeTruthy();
            const runtimeConfig = (await runtimeResponse.json()) as {
                release?: {
                    environment?: string;
                    version?: string;
                    commit?: string;
                    builtAt?: string;
                };
            };
            expect(runtimeConfig.release?.environment).toBe("github-pages");
            expect(runtimeConfig.release?.version).toBeTruthy();
            expect(runtimeConfig.release?.commit).toMatch(/^[0-9a-f]{40}$/);
            expect(runtimeConfig.release?.builtAt).toBeTruthy();
            const manifestRequests: string[] = [];
            const pageErrors: string[] = [];
            page.on("request", (request) => {
                if (
                    request
                        .url()
                        .startsWith(
                            "http://localhost:4300/module-federation.manifest.json",
                        )
                ) {
                    manifestRequests.push(request.url());
                }
            });
            page.on("pageerror", (error) => pageErrors.push(error.message));

            await page.goto(SHOWCASE_DEPLOY_URL);
            await expect(page).toHaveURL(/#\/auth\/authorize/);
            await expect(page.getByTestId("auth-heading")).toBeVisible();
            await expect(page.getByTestId("auth-persona-admin")).toBeVisible();
            expect(manifestRequests.length).toBeGreaterThan(0);

            await page.getByTestId("auth-persona-admin").click();
            await expect(page).not.toHaveURL(/#\/auth\//);
            await expect(page.getByTestId("apps-heading")).toBeVisible();

            await page.getByTestId("shell-help").click();
            const dialog = page.getByRole("dialog", {
                name: "Release details",
            });
            await expect(
                dialog.getByTestId("shell-release-runtime-badge"),
            ).toHaveText("Deployed - GitHub Pages");
            await expect(
                dialog.getByTestId("shell-release-runtime-kind"),
            ).toHaveText("Deployed - GitHub Pages");
            await expect(
                dialog.getByTestId("shell-release-runtime-commit"),
            ).toHaveText(/^\s*[0-9a-f]{40}\s*$/);
            await expect(
                dialog.getByTestId("shell-release-runtime-built-at"),
            ).not.toContainText("Not recorded");
            await expect(
                dialog.getByTestId("shell-release-runtime-served-at"),
            ).toHaveCount(0);
            await dialog
                .getByRole("button", { name: "Close release details" })
                .click();

            await page
                .getByTestId("apps-grid")
                .getByTestId("app-card-core-dashboard")
                .click();
            await expect(
                page.locator('[data-test="sendmsg-root"]:visible'),
            ).toBeVisible({ timeout: 30000 });
            await expect(page.getByTestId("wframe-root")).toHaveCount(4, {
                timeout: 30000,
            });
            await page.getByTestId("wsidebar-nav-typical-dashboard").click();
            await expect(
                page.locator('[data-test="grid-demo-root"]:visible'),
            ).toBeVisible({ timeout: 30000 });
            await expect(page.getByTestId("wframe-root")).toHaveCount(7, {
                timeout: 30000,
            });
            await page.getByTestId("wsidebar-nav-ai-demo").click();
            await expect(
                page.locator('[data-test="core-chat-root"]:visible'),
            ).toBeVisible({ timeout: 30000 });
            await expect(
                page.locator('[data-test="core-doc-viewer-root"]:visible'),
            ).toBeVisible({ timeout: 30000 });
            await expect(page.getByTestId("wframe-root")).toHaveCount(9, {
                timeout: 30000,
            });
            await expect(page.getByTestId("wframe-loading")).toHaveCount(0, {
                timeout: 30000,
            });
            expect(pageErrors).toEqual([]);
        });
    });

    test.describe("production", () => {
        test.skip(
            environment !== "production",
            "Runs only for the production environment.",
        );

        test("has production runtime config and boots without localhost", async ({
            page,
            request,
        }) => {
            const indexResponse = await request.get(SHOWCASE_DEPLOY_URL);
            expect(indexResponse.ok()).toBeTruthy();
            const indexHtml = await indexResponse.text();
            expect(indexHtml).toContain(`<base href="${basePath}">`);

            const runtimeResponse = await request.get(
                `${SHOWCASE_DEPLOY_URL}runtime-config.json`,
            );
            expect(runtimeResponse.ok()).toBeTruthy();
            const runtimeConfig = (await runtimeResponse.json()) as {
                remoteManifestUrl: string;
                apiBaseUrl: string;
                apiAuthMode: string;
                useHashRouting: boolean;
                release?: {
                    environment?: string;
                    version?: string;
                    commit?: string;
                    builtAt?: string;
                };
            };
            expect(runtimeConfig.remoteManifestUrl).toMatch(/^https:\/\//);
            expect(runtimeConfig.remoteManifestUrl).not.toContain("localhost");
            if (process.env["DEPLOY_SHOWCASE_REMOTE_MANIFEST_URL"]) {
                expect(runtimeConfig.remoteManifestUrl).toBe(
                    process.env["DEPLOY_SHOWCASE_REMOTE_MANIFEST_URL"],
                );
            }
            if (runtimeConfig.apiBaseUrl) {
                expect(runtimeConfig.apiBaseUrl).toMatch(/^https:\/\//);
                expect(runtimeConfig.apiBaseUrl).not.toContain("localhost");
            }
            if (process.env["DEPLOY_SHOWCASE_API_BASE_URL"] !== undefined) {
                expect(runtimeConfig.apiBaseUrl).toBe(
                    process.env["DEPLOY_SHOWCASE_API_BASE_URL"],
                );
            }
            expect(runtimeConfig.apiAuthMode).toBe(
                process.env["DEPLOY_SHOWCASE_API_AUTH_MODE"] ?? "cookie",
            );
            expect(runtimeConfig.useHashRouting).toBe(
                (process.env["DEPLOY_SHOWCASE_USE_HASH_ROUTING"] ?? "true") ===
                    "true",
            );
            expect(runtimeConfig.release?.environment).toBe("production");
            expect(runtimeConfig.release?.version).toBeTruthy();
            expect(runtimeConfig.release?.commit).toMatch(/^[0-9a-f]{40}$/);
            expect(runtimeConfig.release?.builtAt).toBeTruthy();

            const expectedManifestUrl = new URL(
                runtimeConfig.remoteManifestUrl,
                SHOWCASE_DEPLOY_URL,
            ).toString();
            const corsHeaders = {
                "access-control-allow-origin": TEST_ORIGIN,
                "access-control-allow-credentials": "true",
                "content-type": "application/json",
            };
            const manifestRequests: string[] = [];
            const pageErrors: string[] = [];
            page.on("pageerror", (error) => pageErrors.push(error.message));

            await page.route(
                "**/module-federation.manifest.json",
                async (route) => {
                    manifestRequests.push(route.request().url());
                    await route.fulfill({
                        status: 200,
                        headers: corsHeaders,
                        body: "{}",
                    });
                },
            );
            await page.route("**/api/oauth/session", async (route) => {
                await route.fulfill({
                    status: 401,
                    headers: corsHeaders,
                    body: JSON.stringify({ error: "Not authenticated." }),
                });
            });
            await page.route("**/api/oauth/personas", async (route) => {
                await route.fulfill({
                    status: 200,
                    headers: corsHeaders,
                    body: JSON.stringify([
                        {
                            id: "admin",
                            name: "Avery Admin",
                            email: "avery.admin@showcase.test",
                            description: "Production smoke persona.",
                            groups: ["showcase-admins"],
                        },
                    ]),
                });
            });

            await page.goto(SHOWCASE_DEPLOY_URL);
            await expect(page).toHaveURL(/\/auth\/authorize/);
            await expect(page.getByTestId("auth-heading")).toBeVisible();
            await expect(page.getByTestId("auth-persona-admin")).toBeVisible();
            expect(manifestRequests).toContain(expectedManifestUrl);
            expect(pageErrors).toEqual([]);
        });
    });
});
