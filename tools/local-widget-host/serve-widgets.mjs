import { spawn } from "node:child_process";
import { discoverWidgets, workspaceRoot } from "./widget-discovery.mjs";

function parseWidgetSelection(argv = process.argv.slice(2)) {
    const values = [];
    for (let index = 0; index < argv.length; index += 1) {
        const argument = argv[index];
        if (argument === "--widgets") {
            const next = argv[index + 1];
            if (next && !next.startsWith("--")) {
                values.push(next);
                index += 1;
            }
            continue;
        }
        if (argument.startsWith("--widgets=")) {
            values.push(argument.slice("--widgets=".length));
        }
    }
    const environmentValue = process.env["LOCAL_WIDGETS"];
    if (values.length === 0 && environmentValue) {
        values.push(environmentValue);
    }
    return values
        .flatMap((value) => value.split(","))
        .map((value) => value.trim())
        .filter((value) => value.length > 0);
}

function selectWidgets(widgets, selection) {
    const wantsAll =
        selection.length === 0 ||
        selection.some((value) => {
            const normalized = value.toLowerCase();
            return normalized === "all" || normalized === "*";
        });
    if (wantsAll) {
        return widgets;
    }

    const selected = [];
    const unknown = [];
    for (const requested of selection) {
        const normalized = requested.toLowerCase();
        const match = widgets.find((widget) =>
            [widget.directory, widget.project, widget.container].some(
                (candidate) => candidate.toLowerCase() === normalized,
            ),
        );
        if (!match) {
            unknown.push(requested);
            continue;
        }
        if (!selected.includes(match)) {
            selected.push(match);
        }
    }

    if (unknown.length > 0) {
        const available =
            widgets
                .map((widget) => `${widget.directory} (${widget.project})`)
                .join(", ") || "(none)";
        throw new Error(
            `Unknown widget selection: ${unknown.join(", ")}. Available widgets: ${available}.`,
        );
    }
    return selected;
}

function startWidgetServers(projects) {
    const npxCommand = process.platform === "win32" ? "npx.cmd" : "npx";
    return spawn(
        npxCommand,
        [
            "nx",
            "run-many",
            "-t",
            "serve",
            "--excludeTaskDependencies",
            "-p",
            projects.join(","),
            "--parallel",
            String(projects.length),
            "--output-style=stream",
        ],
        {
            cwd: workspaceRoot,
            env: {
                ...process.env,
                NX_TUI: "false",
            },
            stdio: "inherit",
            detached: process.platform !== "win32",
        },
    );
}

const widgets = await discoverWidgets();
const selection = parseWidgetSelection();
let selected;
try {
    selected = selectWidgets(widgets, selection);
} catch (error) {
    console.error(
        `[local-widget-host] ${error instanceof Error ? error.message : String(error)}`,
    );
    process.exit(1);
}

if (selected.length === 0) {
    console.log("[local-widget-host] No widget remotes were found to serve.");
    process.exitCode = 0;
} else {
    console.log(
        `[local-widget-host] Starting ${selected.length} widget dev server${selected.length === 1 ? "" : "s"}:`,
    );
    for (const widget of selected) {
        console.log(
            `  - ${widget.project} (${widget.container}) -> http://localhost:${widget.port}`,
        );
    }
    console.log(
        "[local-widget-host] Start the gateway separately with `npx nx run local-widget-host:serve` and showcase with `npx nx run showcase:local`.",
    );

    const childProcess = startWidgetServers(
        selected.map((widget) => widget.project),
    );
    let shuttingDown = false;

    const stopChild = (signal) => {
        if (
            childProcess.exitCode !== null ||
            childProcess.signalCode !== null
        ) {
            return;
        }
        if (process.platform !== "win32" && childProcess.pid) {
            try {
                process.kill(-childProcess.pid, signal);
                return;
            } catch {
                // Fall back to signaling only the direct child.
            }
        }
        childProcess.kill(signal);
    };

    const shutdown = (signal) => {
        if (shuttingDown) {
            return;
        }
        shuttingDown = true;
        stopChild(signal);
        setTimeout(() => process.exit(0), 2000).unref();
    };

    process.on("SIGINT", () => shutdown("SIGINT"));
    process.on("SIGTERM", () => shutdown("SIGTERM"));

    childProcess.on("error", (error) => {
        console.error(
            `[local-widget-host] Could not start widget dev servers: ${error.message}`,
        );
        shutdown("SIGTERM");
    });
    childProcess.on("exit", (code, signal) => {
        if (shuttingDown) {
            process.exit(0);
            return;
        }
        console.error(
            `[local-widget-host] Widget dev servers exited (${signal ?? code ?? "unknown"}).`,
        );
        process.exit(code ?? 1);
    });
}
