import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { createServer } from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const workspaceRoot = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    "../..",
);

function parseArguments(argv) {
    const options = {
        root: null,
        basePath: "/",
        port: 4174,
        spa: false,
    };
    for (let index = 0; index < argv.length; index += 1) {
        const argument = argv[index];
        const next = argv[index + 1];
        if (argument === "--root") {
            options.root = next;
            index += 1;
        } else if (argument === "--base-path") {
            options.basePath = next;
            index += 1;
        } else if (argument === "--port") {
            options.port = Number(next);
            index += 1;
        } else if (argument === "--spa") {
            options.spa = true;
        } else {
            throw new Error(`Unknown argument "${argument}".`);
        }
    }
    if (!options.root) {
        throw new Error("Missing required --root argument.");
    }
    if (!Number.isInteger(options.port) || options.port <= 0) {
        throw new Error(`Invalid port "${options.port}".`);
    }
    options.root = path.resolve(workspaceRoot, options.root);
    const normalizedBase = options.basePath.startsWith("/")
        ? options.basePath
        : `/${options.basePath}`;
    options.basePath = normalizedBase.endsWith("/")
        ? normalizedBase
        : `${normalizedBase}/`;
    return options;
}

const CONTENT_TYPES = {
    ".html": "text/html; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".mjs": "text/javascript; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".map": "application/json; charset=utf-8",
    ".svg": "image/svg+xml",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".gif": "image/gif",
    ".ico": "image/x-icon",
    ".woff": "font/woff",
    ".woff2": "font/woff2",
    ".ttf": "font/ttf",
    ".txt": "text/plain; charset=utf-8",
};

async function resolveFile(root, requestPath) {
    const relativePath = decodeURIComponent(requestPath).replace(/^\/+/, "");
    const candidate = path.resolve(root, relativePath);
    if (candidate !== root && !candidate.startsWith(`${root}${path.sep}`)) {
        return null;
    }
    try {
        const info = await stat(candidate);
        if (info.isDirectory()) {
            const indexFile = path.join(candidate, "index.html");
            const indexInfo = await stat(indexFile);
            return indexInfo.isFile() ? indexFile : null;
        }
        return info.isFile() ? candidate : null;
    } catch {
        return null;
    }
}

const options = parseArguments(process.argv.slice(2));

const server = createServer(async (req, res) => {
    const requestUrl = new URL(req.url ?? "/", "http://localhost");
    if (!requestUrl.pathname.startsWith(options.basePath)) {
        res.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
        res.end(`Not found. Use ${options.basePath}.\n`);
        return;
    }
    const relativeUrl = requestUrl.pathname.slice(options.basePath.length);
    if (requestUrl.pathname === options.basePath.slice(0, -1)) {
        res.writeHead(301, { location: options.basePath });
        res.end();
        return;
    }
    let filePath = await resolveFile(options.root, relativeUrl);
    const acceptsHtml = (req.headers.accept ?? "").includes("text/html");
    if (!filePath && options.spa && acceptsHtml) {
        filePath = await resolveFile(options.root, "index.html");
    }
    if (!filePath) {
        res.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
        res.end(`Not found: ${requestUrl.pathname}\n`);
        return;
    }
    const extension = path.extname(filePath).toLowerCase();
    res.writeHead(200, {
        "content-type": CONTENT_TYPES[extension] ?? "application/octet-stream",
        "cache-control": "no-store",
    });
    if (req.method === "HEAD") {
        res.end();
        return;
    }
    createReadStream(filePath).pipe(res);
});

server.listen(options.port, "0.0.0.0", () => {
    console.log(
        `[serve-static] Serving ${options.root} at http://localhost:${options.port}${options.basePath}`,
    );
});
