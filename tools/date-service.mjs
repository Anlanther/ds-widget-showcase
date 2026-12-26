import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const workspaceRoot = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    "..",
);
const buildOutput = path.join(
    workspaceRoot,
    "dist",
    "libs",
    "date-service-node",
    "index.js",
);

if (!fs.existsSync(buildOutput)) {
    const result = spawnSync(
        "npx",
        ["tsc", "-p", "libs/date-service/tsconfig.node.json"],
        {
            cwd: workspaceRoot,
            stdio: "inherit",
            shell: process.platform === "win32",
        },
    );
    if (result.status !== 0) {
        throw new Error(
            "Could not build date-service for Node tooling. Run `npx nx run date-service:node-build` to see the compiler output.",
        );
    }
}

let DateService;

try {
    ({ DateService } = require(buildOutput));
} catch (error) {
    throw new Error(
        "date-service Node build is missing. Run `npx nx run date-service:node-build` before running this tool.",
        { cause: error },
    );
}

export { DateService };
