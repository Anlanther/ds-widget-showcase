import { spawnSync } from "node:child_process";
import { workspaceRoot } from "./repository/git.mjs";
import { resolveEnvironment } from "./environments.mjs";

function parseEnvironment(argv) {
    const index = argv.indexOf("--environment");
    if (index >= 0 && argv[index + 1]) {
        return argv[index + 1];
    }
    return process.env["DEPLOY_ENVIRONMENT"] ?? "github-pages";
}

const environment = parseEnvironment(process.argv.slice(2));
const config = resolveEnvironment({ environment, target: "storybook" });

console.log(
    `[deploy] Building Storybook for ${config.environment} at ${config.basePath}`,
);
const result = spawnSync(
    "npx",
    [
        "nx",
        "run",
        "design-system:build-storybook",
        "--configuration=ci",
        "--skip-nx-cache",
    ],
    {
        cwd: workspaceRoot,
        stdio: "inherit",
        env: {
            ...process.env,
            STORYBOOK_BASE_PATH: config.basePath,
        },
        shell: process.platform === "win32",
    },
);
if (result.status !== 0) {
    process.exit(result.status ?? 1);
}
