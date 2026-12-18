import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { readdir, readFile } from "node:fs/promises";
import { createServer, request as httpRequest } from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const workspaceRoot = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    "../..",
);
const DEFAULT_HOST_PORT = 4300;
const WIDGETS_PATH_PREFIX = "/widgets/";

const CORS_HEADERS = {
    "access-control-allow-origin": "*",
    "access-control-allow-methods": "GET,HEAD,OPTIONS",
    "access-control-allow-headers": "*",
};

function parsePort() {
    const portArgument = process.argv.find((argument) =>
        argument.startsWith("--port="),
    );
    const raw = portArgument
        ? portArgument.slice("--port=".length)
        : (process.env["LOCAL_WIDGET_HOST_PORT"] ?? String(DEFAULT_HOST_PORT));
    const port = Number(raw);
    if (!Number.isInteger(port) || port <= 0 || port > 65535) {
        throw new Error(`Invalid local widget host port "${raw}".`);
    }
    return port;
}

async function discoverWidgets() {
    const widgetsRoot = path.join(workspaceRoot, "apps/widgets");
    if (!existsSync(widgetsRoot)) {
        return [];
    }

    const entries = await readdir(widgetsRoot, { withFileTypes: true });
    const widgets = [];

    for (const entry of entries
        .filter((candidate) => candidate.isDirectory())
        .sort((first, second) => first.name.localeCompare(second.name))) {
        const widgetDirectory = path.join(widgetsRoot, entry.name);
        const projectPath = path.join(widgetDirectory, "project.json");
        const federationConfigPath = path.join(
            widgetDirectory,
            "module-federation.config.ts",
        );
        const rspackConfigPath = path.join(widgetDirectory, "rspack.config.ts");

        if (
            !existsSync(projectPath) ||
            !existsSync(federationConfigPath) ||
            !existsSync(rspackConfigPath)
        ) {
            continue;
        }

        const project = JSON.parse(await readFile(projectPath, "utf-8"));
        const federationConfig = await readFile(federationConfigPath, "utf-8");
        const rspackConfig = await readFile(rspackConfigPath, "utf-8");
        const container = federationConfig.match(
            /\bname:\s*["']([^"']+)["']/,
        )?.[1];
        const port = Number(
            rspackConfig.match(
                /devServer\s*:\s*\{[\s\S]*?\bport\s*:\s*(\d+)/,
            )?.[1],
        );

        if (
            !container ||
            !Number.isInteger(port) ||
            port <= 0 ||
            port > 65535
        ) {
            console.warn(
                `[local-widget-host] Skipping apps/widgets/${entry.name}: could not read its module federation container name or devServer port.`,
            );
            continue;
        }

        widgets.push({
            directory: entry.name,
            project:
                typeof project.name === "string"
                    ? project.name
                    : `widgets-${entry.name}`,
            container,
            port,
        });
    }

    return widgets;
}

function respondJson(res, status, value, extraHeaders = {}) {
    res.writeHead(status, {
        "content-type": "application/json; charset=utf-8",
        "cache-control": "no-store",
        ...CORS_HEADERS,
        ...extraHeaders,
    });
    res.end(`${JSON.stringify(value, null, 4)}\n`);
}

function respondText(res, status, message) {
    res.writeHead(status, {
        "content-type": "text/plain; charset=utf-8",
        ...CORS_HEADERS,
    });
    res.end(`${message}\n`);
}

function proxyWidgetRequest(widget, req, res, targetPath) {
    const proxyRequest = httpRequest(
        {
            hostname: "127.0.0.1",
            port: widget.port,
            method: req.method,
            path: targetPath,
            headers: {
                ...req.headers,
                host: `localhost:${widget.port}`,
                origin: `http://localhost:${widget.port}`,
            },
        },
        (proxyResponse) => {
            res.writeHead(proxyResponse.statusCode ?? 502, {
                ...proxyResponse.headers,
                ...CORS_HEADERS,
            });
            proxyResponse.pipe(res);
        },
    );

    proxyRequest.on("error", (error) => {
        if (res.headersSent) {
            res.destroy(error);
            return;
        }
        respondText(
            res,
            502,
            `Widget "${widget.container}" is not available yet on port ${widget.port}: ${error.message}`,
        );
    });

    req.on("aborted", () => proxyRequest.destroy());
    req.pipe(proxyRequest);
}

function createGateway(widgets, publicOrigin) {
    const widgetsByContainer = new Map(
        widgets.map((widget) => [widget.container, widget]),
    );
    const manifest = Object.fromEntries(
        widgets.map((widget) => [
            widget.container,
            `${publicOrigin}/widgets/${widget.container}/remoteEntry.js`,
        ]),
    );

    return createServer((req, res) => {
        if (req.method === "OPTIONS") {
            res.writeHead(204, CORS_HEADERS);
            res.end();
            return;
        }

        const requestUrl = new URL(req.url ?? "/", publicOrigin);
        const { pathname } = requestUrl;

        if (pathname === "/module-federation.manifest.json") {
            respondJson(res, 200, manifest);
            return;
        }

        if (
            pathname === "/" ||
            pathname === "/widgets" ||
            pathname === "/widgets/"
        ) {
            respondJson(res, 200, {
                host: publicOrigin,
                manifest: `${publicOrigin}/module-federation.manifest.json`,
                widgets: widgets.map((widget) => ({
                    container: widget.container,
                    project: widget.project,
                    remoteEntry: `${publicOrigin}/widgets/${widget.container}/remoteEntry.js`,
                    devServerPort: widget.port,
                })),
            });
            return;
        }

        if (!pathname.startsWith(WIDGETS_PATH_PREFIX)) {
            respondText(
                res,
                404,
                "Not found. Use /module-federation.manifest.json or /widgets/<container>/.",
            );
            return;
        }

        const remainder = pathname.slice(WIDGETS_PATH_PREFIX.length);
        const slashIndex = remainder.indexOf("/");
        const container = decodeURIComponent(
            slashIndex >= 0 ? remainder.slice(0, slashIndex) : remainder,
        );
        const widget = widgetsByContainer.get(container);
        if (!widget) {
            respondText(res, 404, `Unknown widget container "${container}".`);
            return;
        }

        const assetPath = slashIndex >= 0 ? remainder.slice(slashIndex) : "/";
        proxyWidgetRequest(
            widget,
            req,
            res,
            `${assetPath}${requestUrl.search}`,
        );
    });
}

function listen(server, port) {
    return new Promise((resolve, reject) => {
        server.once("error", reject);
        server.listen(port, "0.0.0.0", () => {
            server.off("error", reject);
            resolve();
        });
    });
}

function startDevelopmentServers(projects, localWidgetOrigin) {
    const npxCommand = process.platform === "win32" ? "npx.cmd" : "npx";
    const environment = {
        ...process.env,
        NX_TUI: "false",
    };
    if (localWidgetOrigin) {
        environment["SHOWCASE_LOCAL_WIDGET_SERVER"] = localWidgetOrigin;
    }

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
            env: environment,
            stdio: "inherit",
            detached: process.platform !== "win32",
        },
    );
}

const port = parsePort();
const publicOrigin =
    process.env["LOCAL_WIDGET_HOST_PUBLIC_ORIGIN"] ??
    `http://localhost:${port}`;
const includeShowcase = process.argv.includes("--showcase");
const gatewayOnly = process.argv.includes("--gateway-only");
const widgets = await discoverWidgets();
const server = createGateway(widgets, publicOrigin);

await listen(server, port);

console.log(
    `[local-widget-host] Local widget server listening at ${publicOrigin}`,
);
console.log(
    `[local-widget-host] Manifest: ${publicOrigin}/module-federation.manifest.json`,
);
console.log(
    `[local-widget-host] Discovered ${widgets.length} widget remote${widgets.length === 1 ? "" : "s"}:`,
);
for (const widget of widgets) {
    console.log(
        `  - ${widget.container} -> ${publicOrigin}/widgets/${widget.container}/remoteEntry.js (dev server :${widget.port})`,
    );
}

const projects = gatewayOnly
    ? []
    : [
          ...(includeShowcase ? ["showcase"] : []),
          ...widgets.map((widget) => widget.project),
      ];

if (gatewayOnly) {
    console.log(
        "[local-widget-host] Gateway-only mode: not starting dev servers.",
    );
} else if (projects.length === 0) {
    console.log("[local-widget-host] No widget remotes were found to start.");
    process.exitCode = 0;
} else {
    console.log(
        `[local-widget-host] Starting dev servers: ${projects.join(", ")}`,
    );
    if (includeShowcase) {
        console.log("[local-widget-host] Showcase: http://localhost:4200");
    }

    const childProcess = startDevelopmentServers(
        projects,
        includeShowcase ? publicOrigin : undefined,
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
        server.closeAllConnections?.();
        server.close(() => process.exit(0));
        setTimeout(() => process.exit(0), 2000).unref();
    };

    process.on("SIGINT", () => shutdown("SIGINT"));
    process.on("SIGTERM", () => shutdown("SIGTERM"));

    childProcess.on("error", (error) => {
        console.error(
            `[local-widget-host] Could not start dev servers: ${error.message}`,
        );
        shutdown("SIGTERM");
    });
    childProcess.on("exit", (code, signal) => {
        if (shuttingDown) {
            return;
        }
        shuttingDown = true;
        console.error(
            `[local-widget-host] Dev servers exited (${signal ?? code ?? "unknown"}).`,
        );
        server.closeAllConnections?.();
        server.close(() => process.exit(code ?? 1));
        setTimeout(() => process.exit(code ?? 1), 500).unref();
    });
}
