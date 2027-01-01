import { spawnSync } from "node:child_process";
import { workspaceRoot } from "../repository/git.mjs";

export function parseEnvironmentArgument(argv, env = process.env) {
    const index = argv.indexOf("--environment");
    if (index >= 0 && argv[index + 1]) {
        return argv[index + 1];
    }
    return env["DEPLOY_ENVIRONMENT"] ?? "github-pages";
}

export function runNxCommand(args, { env = {}, cwd = workspaceRoot } = {}) {
    const result = spawnSync("npx", ["nx", ...args], {
        cwd,
        stdio: "inherit",
        env: { ...process.env, ...env },
        shell: process.platform === "win32",
    });
    return result.status ?? 1;
}
