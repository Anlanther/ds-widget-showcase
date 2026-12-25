import { spawnSync } from "node:child_process";
import { rmSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const workspaceRoot = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    "../..",
);
const WIDGET_PROJECTS = [
    "widgets-receive-message",
    "widgets-send-message",
    "widgets-message-logger",
    "widgets-showcase-console",
    "widgets-core-grid",
    "widgets-core-filter",
    "widgets-core-chat",
    "widgets-core-chart",
    "widgets-security-search",
    "widgets-credit-ratings",
    "widgets-portfolio-exposure",
];
const RELEASE_DESCRIPTORS = [
    "configuration/releases/showcase-examples/showcase-examples-1.0.0.json",
    "configuration/releases/issuer-research/issuer-research-1.0.0.json",
    "configuration/releases/issuer-research/issuer-research-1.1.0.json",
    "configuration/releases/portfolio-exposure/portfolio-exposure-1.0.0.json",
];

function run(command, args) {
    const result = spawnSync(command, args, {
        cwd: workspaceRoot,
        stdio: "inherit",
        env: { ...process.env, NX_TUI: "false" },
        shell: process.platform === "win32",
    });
    if (result.status !== 0) {
        process.exit(result.status ?? 1);
    }
}

rmSync(path.join(workspaceRoot, "tmp", "playwright-release", "state.json"), {
    force: true,
});
run("npx", [
    "nx",
    "run-many",
    "-t",
    "build",
    "-p",
    WIDGET_PROJECTS.join(","),
    "--output-style=stream",
]);
for (const descriptor of RELEASE_DESCRIPTORS) {
    run("node", [
        "tools/releases/publish-release.mjs",
        "--descriptor",
        descriptor,
    ]);
}
