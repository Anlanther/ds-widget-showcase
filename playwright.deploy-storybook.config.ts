import { defineConfig } from "@playwright/test";

const rawBasePath =
    process.env["DEPLOY_BASE_PATH"] ?? "/ds-widget-showcase/storybook/";
const basePath = rawBasePath.endsWith("/") ? rawBasePath : `${rawBasePath}/`;
const baseURL = `http://localhost:4175${basePath}`;
const reuseExistingServer = !process.env["CI"];

export default defineConfig({
    testDir: "./tests/storybook",
    testMatch: "storybook.spec.ts",
    fullyParallel: false,
    workers: 1,
    forbidOnly: Boolean(process.env["CI"]),
    retries: process.env["CI"] ? 1 : 0,
    reporter: [
        ["list"],
        [
            "html",
            {
                open: "never",
                outputFolder: "playwright-report/deploy-storybook",
            },
        ],
    ],
    outputDir: "test-results/deploy-storybook",
    use: {
        baseURL,
        viewport: { width: 1440, height: 900 },
        trace: "retain-on-failure",
        screenshot: "only-on-failure",
        testIdAttribute: "data-test",
    },
    webServer: [
        {
            command: `node tools/deploy/serve-static.mjs --root dist/storybook/design-system --base-path ${basePath} --port 4175`,
            url: `${baseURL}index.json`,
            reuseExistingServer,
            timeout: 120000,
        },
    ],
});
