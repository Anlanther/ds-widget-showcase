import { createReadStream, existsSync, statSync } from "node:fs";
import path from "node:path";
import { CORS_HEADERS } from "./gateway-http.mjs";

export const RELEASES_PATH_PREFIX = "/releases/";
const IMMUTABLE_RELEASE_PATH = /^\/releases\/widgets\/[^/]+\/[^/]+\/[^/]+\//;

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

export function resolveReleaseFile(registryRoot, requestPath) {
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

export function releaseContentType(filePath) {
    const extension = path.extname(filePath).toLowerCase();
    return RELEASE_CONTENT_TYPES[extension] ?? "application/octet-stream";
}

export function releaseCacheControl(requestPath) {
    return IMMUTABLE_RELEASE_PATH.test(requestPath)
        ? "public, max-age=31536000, immutable"
        : "no-store";
}

export function serveReleaseFile(req, res, filePath, requestPath) {
    res.writeHead(200, {
        "content-type": releaseContentType(filePath),
        "cache-control": releaseCacheControl(requestPath),
        ...CORS_HEADERS,
    });
    if (req.method === "HEAD") {
        res.end();
        return;
    }
    createReadStream(filePath).pipe(res);
}
