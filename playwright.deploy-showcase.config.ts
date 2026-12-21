import { defineConfig } from "@playwright/test";

const environment = process.env["DEPLOY_ENVIRONMENT"] ?? "github-pages";
const rawBasePath =
    process.env["DEPLOY_BASE_PATH"] ?? "/ds-widget-showcase/showcase/";
const basePath = rawBasePath.endsWith("/") ? rawBasePath : `${rawBasePath}/`;
const baseURL = `http://localhost:4174${basePath}`;
const reuseExistingServer = !process.env["CI"];
const nxEnv = {
    NX_TUI: "false",
};

const webServer = [];

if (environment === "github-pages") {
    webServer.push(
        {
            command: "npx nx run local-backend:serve",
            url: "http://localhost:4400/api/health",
            reuseExistingServer,
            env: {
                ...nxEnv,
                LOCAL_BACKEND_STATE_FILE: "tmp/playwright-pages/state.json",
            },
            timeout: 120000,
        },
        {
            command: "npx nx run local-widget-host:serve",
            url: "http://localhost:4300/",
            reuseExistingServer,
            env: nxEnv,
            timeout: 120000,
        },
        {
            command: "npx nx run local-widget-host:serve-widgets",
            url: "http://localhost:4201/remoteEntry.js",
            reuseExistingServer,
            env: nxEnv,
            timeout: 180000,
        },
    );
}

webServer.push({
    command: `node tools/deploy/serve-static.mjs --root dist/apps/showcase/browser --base-path ${basePath} --port 4174 --spa`,
    url: baseURL,
    reuseExistingServer,
    env: nxEnv,
    timeout: 120000,
});

export default defineConfig({
    testDir: "./tests/deployment",
    testMatch: "showcase.spec.ts",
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
                outputFolder: "playwright-report/deploy-showcase",
            },
        ],
    ],
    outputDir: "test-results/deploy-showcase",
    use: {
        baseURL,
        viewport: { width: 1440, height: 900 },
        trace: "retain-on-failure",
        screenshot: "only-on-failure",
        testIdAttribute: "data-test",
    },
    webServer,
});
