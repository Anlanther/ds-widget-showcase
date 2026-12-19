import { spawn } from "node:child_process";
import { createServer } from "node:net";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PORTS } from "./ports.mjs";

const workspaceRoot = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    "../..",
);
const port = PORTS.nxGraph;

function isPortFree(port) {
    return new Promise((resolve) => {
        const server = createServer();
        server.once("error", () => resolve(false));
        server.listen(port, "0.0.0.0", () => {
            server.close(() => resolve(true));
        });
    });
}

if (!(await isPortFree(port))) {
    console.error(
        `[graph] Port ${port} is already in use. Stop the existing process (for example a previous "nx graph") and try again.`,
    );
    process.exit(1);
}

const nxBinary = path.join(
    workspaceRoot,
    "node_modules",
    ".bin",
    process.platform === "win32" ? "nx.cmd" : "nx",
);

console.log(
    `[graph] Starting Nx project graph at http://localhost:${port}/projects`,
);
const child = spawn(
    nxBinary,
    ["graph", "--host", "0.0.0.0", "--port", String(port)],
    {
        cwd: workspaceRoot,
        env: { ...process.env, NX_TUI: "false" },
        stdio: "inherit",
    },
);

child.on("error", (error) => {
    console.error(`[graph] Could not start Nx: ${error.message}`);
    process.exit(1);
});
child.on("exit", (code) => {
    process.exit(code ?? 0);
});

for (const signal of ["SIGINT", "SIGTERM"]) {
    process.on(signal, () => {
        if (child.exitCode === null && child.signalCode === null) {
            child.kill(signal);
        }
    });
}
