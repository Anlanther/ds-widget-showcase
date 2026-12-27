import { spawnSync } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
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
const config = resolveEnvironment({ environment, target: "showcase" });
const outputDirectory = path.join(workspaceRoot, "dist/apps/showcase/browser");

console.log(
    `[deploy] Building showcase for ${config.environment} at ${config.basePath}`,
);
const result = spawnSync(
    "npx",
    ["nx", "build", "showcase", "--skip-nx-cache"],
    {
        cwd: workspaceRoot,
        stdio: "inherit",
        env: {
            ...process.env,
            SHOWCASE_BASE_HREF: config.basePath,
        },
        shell: process.platform === "win32",
    },
);
if (result.status !== 0) {
    process.exit(result.status ?? 1);
}

const configPath = path.join(outputDirectory, "runtime-config.json");
await mkdir(outputDirectory, { recursive: true });
await writeFile(
    configPath,
    `${JSON.stringify(config.runtimeConfig, null, 4)}\n`,
    "utf8",
);
console.log(`[deploy] Wrote ${configPath}`);
