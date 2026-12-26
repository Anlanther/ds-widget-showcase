import { defineConfig } from "@playwright/test";

const baseURL = "http://localhost:4200";
const reuseExistingServer = !process.env["CI"];
const backendStateFile =
    process.env["PLAYWRIGHT_STATE_FILE"] ?? "tmp/playwright-visual/state.json";
const nxEnv = {
    NX_TUI: "false",
};

export default defineConfig({
    testDir: "./tests",
    testIgnore: ["deployment/**", "release/**", "storybook/**"],
    fullyParallel: false,
    workers: 1,
    forbidOnly: Boolean(process.env["CI"]),
    retries: process.env["CI"] ? 1 : 0,
    reporter: [
        ["list"],
        ["html", { open: "never", outputFolder: "playwright-report" }],
    ],
    use: {
        baseURL,
        viewport: { width: 1440, height: 900 },
        trace: "retain-on-failure",
        screenshot: "only-on-failure",
        testIdAttribute: "data-test",
    },
    expect: {
        toHaveScreenshot: {
            animations: "disabled",
            caret: "hide",
            maxDiffPixelRatio: 0.01,
        },
    },
    webServer: [
        {
            command: "npx nx run local-backend:serve",
            url: "http://localhost:4400/api/health",
            reuseExistingServer,
            env: {
                ...nxEnv,
                LOCAL_BACKEND_STATE_FILE: backendStateFile,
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
            command: "npx nx run showcase:local",
            url: baseURL,
            reuseExistingServer,
            env: nxEnv,
            timeout: 180000,
        },
        {
            command: "npx nx run local-widget-host:serve-widgets",
            url: "http://localhost:4201/remoteEntry.js",
            reuseExistingServer,
            env: nxEnv,
            timeout: 180000,
        },
    ],
});
