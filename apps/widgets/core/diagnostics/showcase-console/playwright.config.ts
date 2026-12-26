import { defineConfig } from "@playwright/test";

const reuseExistingServer = !process.env["CI"];
const nxEnv = {
    NX_TUI: "false",
};

export default defineConfig({
    testDir: "./tests",
    outputDir: "../../../../../test-results/widgets-showcase-console",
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
                outputFolder:
                    "../../../../../playwright-report/widgets-showcase-console",
            },
        ],
    ],
    use: {
        baseURL: "http://localhost:4300",
        viewport: { width: 1440, height: 900 },
        trace: "retain-on-failure",
        screenshot: "only-on-failure",
        testIdAttribute: "data-test",
    },
    webServer: [
        {
            command: "npx nx run local-widget-host:serve",
            url: "http://localhost:4300/",
            reuseExistingServer,
            env: nxEnv,
            timeout: 120000,
        },
        {
            command:
                "npx nx run local-widget-host:serve-widgets --widgets=showcase-console",
            url: "http://localhost:4204/remoteEntry.js",
            reuseExistingServer,
            env: nxEnv,
            timeout: 180000,
        },
    ],
});
