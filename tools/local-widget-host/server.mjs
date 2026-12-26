import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer, request as httpRequest } from "node:http";
import { createConnection } from "node:net";
import path from "node:path";
import { PORTS } from "../ports/ports.mjs";
import { resolveRegistryRoot } from "../releases/registry-assets.mjs";
import { discoverWidgets, workspaceRoot } from "./widget-discovery.mjs";
const WIDGETS_PATH_PREFIX = "/widgets/";
const RELEASES_PATH_PREFIX = "/releases/";
const AVAILABILITY_TIMEOUT_MS = 250;

const RELEASE_CONTENT_TYPES = {
    ".html": "text/html; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".mjs": "text/javascript; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".map": "application/json; charset=utf-8",
    ".svg": "image/svg+xml",
    ".png": "image/png",
    ".woff": "font/woff",
    ".woff2": "font/woff2",
    ".txt": "text/plain; charset=utf-8",
};

function resolveReleaseFile(registryRoot, requestPath) {
    let relativePath;
    try {
        relativePath = decodeURIComponent(
            requestPath.slice(RELEASES_PATH_PREFIX.length),
        ).replace(/^\/+/, "");
    } catch {
        return null;
    }
    if (!relativePath) {
        return null;
    }
    const candidate = path.resolve(registryRoot, relativePath);
    if (
        candidate !== registryRoot &&
        !candidate.startsWith(`${registryRoot}${path.sep}`)
    ) {
        return null;
    }
    if (!existsSync(candidate) || !statSync(candidate).isFile()) {
        return null;
    }
    return candidate;
}

function serveReleaseFile(req, res, filePath, requestPath) {
    const extension = path.extname(filePath).toLowerCase();
    const immutable = /^\/releases\/widgets\/[^/]+\/[^/]+\/[^/]+\//.test(
        requestPath,
    );
    res.writeHead(200, {
        "content-type":
            RELEASE_CONTENT_TYPES[extension] ?? "application/octet-stream",
        "cache-control": immutable
            ? "public, max-age=31536000, immutable"
            : "no-store",
        ...CORS_HEADERS,
    });
    if (req.method === "HEAD") {
        res.end();
        return;
    }
    createReadStream(filePath).pipe(res);
}

const CORS_HEADERS = {
    "access-control-allow-origin": "*",
    "access-control-allow-methods": "GET,HEAD,OPTIONS",
    "access-control-allow-headers": "*",
    "access-control-allow-private-network": "true",
};

function parsePort() {
    const portArgument = process.argv.find((argument) =>
        argument.startsWith("--port="),
    );
    const raw = portArgument
        ? portArgument.slice("--port=".length)
        : (process.env["LOCAL_WIDGET_HOST_PORT"] ??
          String(PORTS.localWidgetHost));
    const port = Number(raw);
    if (!Number.isInteger(port) || port <= 0 || port > 65535) {
        throw new Error(`Invalid local widget host port "${raw}".`);
    }
    return port;
}

function probeWidgetPort(port) {
    return new Promise((resolve) => {
        let settled = false;
        const socket = createConnection({ host: "127.0.0.1", port });
        const finish = (available) => {
            if (settled) {
                return;
            }
            settled = true;
            socket.destroy();
            resolve(available);
        };
        socket.setTimeout(AVAILABILITY_TIMEOUT_MS, () => finish(false));
        socket.once("connect", () => finish(true));
        socket.once("error", () => finish(false));
    });
}

function mapWidgetAvailability(widgets) {
    return Promise.all(
        widgets.map(async (widget) => ({
            ...widget,
            available: await probeWidgetPort(widget.port),
        })),
    );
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

function createGateway(initialWidgets, publicOrigin) {
    const registryRoot = resolveRegistryRoot(workspaceRoot);
    let widgets = initialWidgets;
    let refreshPromise = null;

    function refreshWidgets() {
        if (!refreshPromise) {
            refreshPromise = Promise.resolve()
                .then(() => discoverWidgets())
                .then((nextWidgets) => {
                    widgets = nextWidgets;
                    return nextWidgets;
                })
                .finally(() => {
                    refreshPromise = null;
                });
        }
        return refreshPromise;
    }

    function findWidget(container) {
        return widgets.find((widget) => widget.container === container);
    }

    return createServer(async (req, res) => {
        try {
            if (req.method === "OPTIONS") {
                res.writeHead(204, CORS_HEADERS);
                res.end();
                return;
            }

            const requestUrl = new URL(req.url ?? "/", publicOrigin);
            const { pathname } = requestUrl;

            if (pathname === "/module-federation.manifest.json") {
                const currentWidgets = await refreshWidgets();
                const availability =
                    await mapWidgetAvailability(currentWidgets);
                const manifest = Object.fromEntries(
                    availability
                        .filter((widget) => widget.available)
                        .map((widget) => [
                            widget.container,
                            `${publicOrigin}/widgets/${widget.container}/remoteEntry.js`,
                        ]),
                );
                respondJson(res, 200, manifest);
                return;
            }

            if (
                pathname === "/" ||
                pathname === "/widgets" ||
                pathname === "/widgets/" ||
                pathname === "/widget-inventory.json"
            ) {
                const currentWidgets = await refreshWidgets();
                const availability =
                    await mapWidgetAvailability(currentWidgets);
                const widgets = availability.map((widget) => ({
                    container: widget.container,
                    project: widget.project,
                    projectId: widget.projectId,
                    domainId: widget.domainId,
                    widgetGroupId: widget.widgetGroupId,
                    widgetGroupName: widget.widgetGroupName,
                    directory: widget.directory,
                    path: widget.path,
                    relativePath: widget.relativePath,
                    widgetType: widget.widgetType,
                    remoteEntry: `${publicOrigin}/widgets/${widget.container}/remoteEntry.js`,
                    devServerPort: widget.port,
                    available: widget.available,
                }));
                if (pathname === "/widget-inventory.json") {
                    respondJson(res, 200, { widgets });
                    return;
                }
                respondJson(res, 200, {
                    host: publicOrigin,
                    manifest: `${publicOrigin}/module-federation.manifest.json`,
                    widgets,
                });
                return;
            }

            if (pathname.startsWith(RELEASES_PATH_PREFIX)) {
                const filePath = resolveReleaseFile(registryRoot, pathname);
                if (!filePath) {
                    respondText(res, 404, "Release asset not found.");
                    return;
                }
                serveReleaseFile(req, res, filePath, pathname);
                return;
            }

            if (!pathname.startsWith(WIDGETS_PATH_PREFIX)) {
                respondText(
                    res,
                    404,
                    "Not found. Use /module-federation.manifest.json, /widgets/<container>/, or /releases/.",
                );
                return;
            }

            const remainder = pathname.slice(WIDGETS_PATH_PREFIX.length);
            const slashIndex = remainder.indexOf("/");
            const container = decodeURIComponent(
                slashIndex >= 0 ? remainder.slice(0, slashIndex) : remainder,
            );
            let widget = findWidget(container);
            if (!widget) {
                await refreshWidgets();
                widget = findWidget(container);
            }
            if (!widget) {
                respondText(
                    res,
                    404,
                    `Unknown widget container "${container}".`,
                );
                return;
            }

            const assetPath =
                slashIndex >= 0 ? remainder.slice(slashIndex) : "/";
            proxyWidgetRequest(
                widget,
                req,
                res,
                `${assetPath}${requestUrl.search}`,
            );
        } catch (error) {
            if (res.headersSent) {
                res.destroy(error);
                return;
            }
            respondText(
                res,
                500,
                error instanceof Error
                    ? error.message
                    : "Local widget gateway request failed.",
            );
        }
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

const port = parsePort();
const publicOrigin =
    process.env["LOCAL_WIDGET_HOST_PUBLIC_ORIGIN"] ??
    `http://localhost:${port}`;
const widgets = discoverWidgets();
const server = createGateway(widgets, publicOrigin);

await listen(server, port);

console.log(
    `[local-widget-host] Local widget gateway listening at ${publicOrigin}`,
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
console.log(
    "[local-widget-host] Start widget dev servers separately with: npx nx run local-widget-host:serve-widgets --widgets=<names>",
);
console.log(
    "[local-widget-host] The manifest refreshes on request and includes only widgets with a reachable dev server.",
);
