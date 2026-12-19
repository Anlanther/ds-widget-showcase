import { createServer } from "node:http";
import { PORTS } from "../ports/ports.mjs";
import { createMockOAuth } from "./mock-oauth.mjs";
import { createStateStore, getUserState } from "./state-store.mjs";
const SESSION_COOKIE_NAME = "showcase_mock_session";
const MAX_BODY_BYTES = 1024 * 1024;
const COLOR_SCHEMES = new Set(["light", "dark"]);
const DENSITIES = new Set(["sm", "md", "lg"]);
const ICON_TONES = new Set([
    "neutral",
    "primary",
    "success",
    "warning",
    "danger",
    "info",
    "outline",
]);

class HttpError extends Error {
    constructor(status, message) {
        super(message);
        this.status = status;
    }
}

function isRecord(value) {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value) {
    return typeof value === "string" && value.trim().length > 0;
}

function isFiniteNumber(value) {
    return typeof value === "number" && Number.isFinite(value);
}

function toMessage(error) {
    return error instanceof Error ? error.message : "Request failed.";
}

function parsePort() {
    const portArgument = process.argv.find((argument) =>
        argument.startsWith("--port="),
    );
    const raw = portArgument
        ? portArgument.slice("--port=".length)
        : (process.env["LOCAL_BACKEND_PORT"] ?? String(PORTS.localBackend));
    const port = Number(raw);
    if (!Number.isInteger(port) || port <= 0 || port > 65535) {
        throw new Error(`Invalid local backend port "${raw}".`);
    }
    return port;
}

function corsHeaders(req) {
    const origin = req.headers.origin;
    if (!origin) {
        return {};
    }
    return {
        "access-control-allow-origin": origin,
        "access-control-allow-credentials": "true",
        "access-control-allow-methods": "GET,POST,PUT,OPTIONS",
        "access-control-allow-headers": "content-type",
        vary: "Origin",
    };
}

function respondJson(req, res, status, value, extraHeaders = {}) {
    res.writeHead(status, {
        "content-type": "application/json; charset=utf-8",
        "cache-control": "no-store",
        ...corsHeaders(req),
        ...extraHeaders,
    });
    res.end(`${JSON.stringify(value)}\n`);
}

async function readJsonBody(req) {
    if (req.method === "GET" || req.method === "HEAD") {
        return undefined;
    }
    const chunks = [];
    let totalBytes = 0;
    for await (const chunk of req) {
        const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
        totalBytes += buffer.length;
        if (totalBytes > MAX_BODY_BYTES) {
            throw new HttpError(413, "Request body is too large.");
        }
        chunks.push(buffer);
    }
    if (totalBytes === 0) {
        throw new HttpError(400, "Request body is required.");
    }
    try {
        return JSON.parse(Buffer.concat(chunks).toString("utf8"));
    } catch {
        throw new HttpError(400, "Request body must be valid JSON.");
    }
}

function parseCookies(req) {
    const header = req.headers.cookie;
    const cookies = {};
    if (!header) {
        return cookies;
    }
    for (const part of header.split(";")) {
        const separator = part.indexOf("=");
        if (separator < 0) {
            continue;
        }
        const name = part.slice(0, separator).trim();
        const rawValue = part.slice(separator + 1).trim();
        if (!name) {
            continue;
        }
        try {
            cookies[name] = decodeURIComponent(rawValue);
        } catch {
            cookies[name] = rawValue;
        }
    }
    return cookies;
}

function sessionCookie(sessionId, expiresAt) {
    const maxAge = Math.max(0, Math.floor((expiresAt - Date.now()) / 1000));
    return `${SESSION_COOKIE_NAME}=${encodeURIComponent(sessionId)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}`;
}

function clearSessionCookie() {
    return `${SESSION_COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`;
}

function normalizePreferences(value) {
    if (!isRecord(value)) {
        throw new HttpError(400, "Preferences payload must be an object.");
    }
    const preferences = {};
    const theme = value["theme"];
    if (isNonEmptyString(theme)) {
        preferences.theme = theme;
    }
    const colorScheme = value["colorScheme"];
    if (typeof colorScheme === "string" && COLOR_SCHEMES.has(colorScheme)) {
        preferences.colorScheme = colorScheme;
    }
    const density = value["density"];
    if (typeof density === "string" && DENSITIES.has(density)) {
        preferences.density = density;
    }
    return preferences;
}

function isWorkspaceWidget(value) {
    if (!isRecord(value)) {
        return false;
    }
    const metadata = value["metadata"];
    const layout = value["layout"];
    return (
        isNonEmptyString(value["type"]) &&
        isNonEmptyString(value["icon"]) &&
        isNonEmptyString(value["iconTone"]) &&
        (value["badge"] === undefined || typeof value["badge"] === "string") &&
        (value["badgeVariant"] === undefined ||
            typeof value["badgeVariant"] === "string") &&
        isRecord(metadata) &&
        isNonEmptyString(metadata["uuid"]) &&
        isNonEmptyString(metadata["name"]) &&
        typeof metadata["description"] === "string" &&
        Array.isArray(metadata["tags"]) &&
        metadata["tags"].every(isNonEmptyString) &&
        isRecord(layout) &&
        isFiniteNumber(layout["x"]) &&
        isFiniteNumber(layout["y"]) &&
        isFiniteNumber(layout["cols"]) &&
        isFiniteNumber(layout["rows"])
    );
}

function normalizeWorkspaceWidgets(value) {
    if (!isRecord(value)) {
        throw new HttpError(
            400,
            "Workspace widgets payload must be an object.",
        );
    }
    const result = {};
    for (const [workspaceId, widgets] of Object.entries(value)) {
        if (!isNonEmptyString(workspaceId)) {
            throw new HttpError(
                400,
                "Workspace IDs must be non-empty strings.",
            );
        }
        if (!Array.isArray(widgets) || !widgets.every(isWorkspaceWidget)) {
            throw new HttpError(
                400,
                `Workspace "${workspaceId}" contains invalid widget data.`,
            );
        }
        result[workspaceId] = widgets;
    }
    return result;
}

function normalizeWorkspaceMetadata(value) {
    if (!isRecord(value)) {
        throw new HttpError(400, "Workspace metadata must be an object.");
    }
    const label = value["label"];
    const icon = value["icon"];
    const description = value["description"];
    const badge = value["badge"];
    const badgeVariant = value["badgeVariant"];
    if (
        !isNonEmptyString(label) ||
        !isNonEmptyString(icon) ||
        typeof description !== "string" ||
        (badge !== undefined && typeof badge !== "string") ||
        (badgeVariant !== undefined &&
            (typeof badgeVariant !== "string" || !ICON_TONES.has(badgeVariant)))
    ) {
        throw new HttpError(400, "Workspace metadata is invalid.");
    }
    const normalized = {
        label: label.trim(),
        icon: icon.trim(),
        description: description.trim(),
    };
    const trimmedBadge = typeof badge === "string" ? badge.trim() : "";
    if (trimmedBadge) {
        normalized.badge = trimmedBadge;
        normalized.badgeVariant = badgeVariant ?? "neutral";
    }
    return normalized;
}

function normalizeWorkspaceMetadataMap(value) {
    if (!isRecord(value)) {
        throw new HttpError(
            400,
            "Workspace metadata payload must be an object.",
        );
    }
    const result = {};
    for (const [workspaceId, metadata] of Object.entries(value)) {
        if (!isNonEmptyString(workspaceId)) {
            throw new HttpError(
                400,
                "Workspace IDs must be non-empty strings.",
            );
        }
        result[workspaceId] = normalizeWorkspaceMetadata(metadata);
    }
    return result;
}

function isCreatedApp(value) {
    if (!isRecord(value)) {
        return false;
    }
    return (
        isNonEmptyString(value["id"]) &&
        isNonEmptyString(value["name"]) &&
        typeof value["description"] === "string" &&
        isNonEmptyString(value["category"]) &&
        Array.isArray(value["tags"]) &&
        value["tags"].every(isNonEmptyString) &&
        isNonEmptyString(value["icon"]) &&
        typeof value["iconTone"] === "string" &&
        ICON_TONES.has(value["iconTone"]) &&
        isNonEmptyString(value["createdAt"])
    );
}

function normalizeUserApps(value) {
    if (!isRecord(value)) {
        throw new HttpError(400, "User apps payload must be an object.");
    }
    const favouriteAppIds = value["favouriteAppIds"];
    const createdApps = value["createdApps"];
    if (
        !Array.isArray(favouriteAppIds) ||
        !favouriteAppIds.every(isNonEmptyString)
    ) {
        throw new HttpError(
            400,
            "Favourite app IDs must be an array of non-empty strings.",
        );
    }
    if (!Array.isArray(createdApps) || !createdApps.every(isCreatedApp)) {
        throw new HttpError(400, "Created apps contain invalid data.");
    }
    return {
        favouriteAppIds: [...new Set(favouriteAppIds)],
        createdApps,
    };
}

function createRequestHandler(store, oauth) {
    async function getSession(req) {
        const sessionId = parseCookies(req)[SESSION_COOKIE_NAME];
        if (!sessionId) {
            return { sessionId: null, session: null };
        }
        const result = oauth.validateSession(sessionId);
        if (result.changed) {
            await store.save();
        }
        return { sessionId, session: result.session };
    }

    async function requireSession(req) {
        const { session } = await getSession(req);
        if (!session) {
            throw new HttpError(401, "Not authenticated.");
        }
        return session;
    }

    async function route(req, res) {
        if (req.method === "OPTIONS") {
            res.writeHead(204, corsHeaders(req));
            res.end();
            return;
        }

        const requestUrl = new URL(req.url ?? "/", "http://localhost");
        const { pathname } = requestUrl;
        const method = req.method ?? "GET";
        const state = store.getState();

        if (method === "GET" && pathname === "/api/health") {
            respondJson(req, res, 200, { ok: true });
            return;
        }

        if (method === "GET" && pathname === "/api/oauth/personas") {
            respondJson(req, res, 200, oauth.personas);
            return;
        }

        if (method === "POST" && pathname === "/api/oauth/authorize") {
            const body = await readJsonBody(req);
            try {
                respondJson(req, res, 200, oauth.authorize(body));
            } catch (error) {
                throw new HttpError(400, toMessage(error));
            }
            return;
        }

        if (method === "POST" && pathname === "/api/oauth/token") {
            const body = await readJsonBody(req);
            let result;
            try {
                result = oauth.exchangeCode(body);
            } catch (error) {
                throw new HttpError(400, toMessage(error));
            }
            await store.save();
            respondJson(
                req,
                res,
                200,
                { expiresAt: result.expiresAt },
                {
                    "set-cookie": sessionCookie(
                        result.sessionId,
                        result.expiresAt,
                    ),
                },
            );
            return;
        }

        if (method === "GET" && pathname === "/api/oauth/session") {
            const { session } = await getSession(req);
            if (!session) {
                throw new HttpError(401, "Not authenticated.");
            }
            respondJson(req, res, 200, session);
            return;
        }

        if (method === "POST" && pathname === "/api/oauth/revoke") {
            const sessionId = parseCookies(req)[SESSION_COOKIE_NAME];
            const changed = sessionId ? oauth.revokeSession(sessionId) : false;
            if (changed) {
                await store.save();
            }
            respondJson(
                req,
                res,
                200,
                { ok: true },
                { "set-cookie": clearSessionCookie() },
            );
            return;
        }

        if (method === "GET" && pathname === "/api/me/preferences") {
            const session = await requireSession(req);
            respondJson(
                req,
                res,
                200,
                getUserState(state, session.user.id).preferences,
            );
            return;
        }

        if (method === "PUT" && pathname === "/api/me/preferences") {
            const session = await requireSession(req);
            const preferences = normalizePreferences(await readJsonBody(req));
            getUserState(state, session.user.id).preferences = preferences;
            await store.save();
            respondJson(req, res, 200, preferences);
            return;
        }

        if (method === "GET" && pathname === "/api/me/workspace-widgets") {
            const session = await requireSession(req);
            respondJson(
                req,
                res,
                200,
                getUserState(state, session.user.id).workspaceWidgets,
            );
            return;
        }

        if (method === "PUT" && pathname === "/api/me/workspace-widgets") {
            const session = await requireSession(req);
            if (!session.capabilities?.manageWidgets) {
                throw new HttpError(
                    403,
                    "Managing workspace widgets requires the workspace-admin role.",
                );
            }
            const workspaceWidgets = normalizeWorkspaceWidgets(
                await readJsonBody(req),
            );
            getUserState(state, session.user.id).workspaceWidgets =
                workspaceWidgets;
            await store.save();
            respondJson(req, res, 200, workspaceWidgets);
            return;
        }

        if (method === "GET" && pathname === "/api/me/workspace-metadata") {
            const session = await requireSession(req);
            respondJson(
                req,
                res,
                200,
                getUserState(state, session.user.id).workspaceMetadata,
            );
            return;
        }

        if (method === "PUT" && pathname === "/api/me/workspace-metadata") {
            const session = await requireSession(req);
            if (!session.capabilities?.editWorkspaceMetadata) {
                throw new HttpError(
                    403,
                    "Editing workspace metadata requires the workspace-admin role.",
                );
            }
            const workspaceMetadata = normalizeWorkspaceMetadataMap(
                await readJsonBody(req),
            );
            getUserState(state, session.user.id).workspaceMetadata =
                workspaceMetadata;
            await store.save();
            respondJson(req, res, 200, workspaceMetadata);
            return;
        }

        if (method === "GET" && pathname === "/api/me/apps") {
            const session = await requireSession(req);
            respondJson(
                req,
                res,
                200,
                getUserState(state, session.user.id).userApps,
            );
            return;
        }

        if (method === "PUT" && pathname === "/api/me/apps") {
            const session = await requireSession(req);
            const userApps = normalizeUserApps(await readJsonBody(req));
            getUserState(state, session.user.id).userApps = userApps;
            await store.save();
            respondJson(req, res, 200, userApps);
            return;
        }

        throw new HttpError(404, "Not found.");
    }

    return async function handleRequest(req, res) {
        try {
            await route(req, res);
        } catch (error) {
            if (res.headersSent) {
                res.destroy(error instanceof Error ? error : undefined);
                return;
            }
            if (error instanceof HttpError) {
                respondJson(req, res, error.status, { error: error.message });
                return;
            }
            console.error("[local-backend] Request failed:", error);
            respondJson(req, res, 500, {
                error: "Local backend request failed.",
            });
        }
    };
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
const store = createStateStore();
await store.load();
const oauth = createMockOAuth(store.getState());
const server = createServer(createRequestHandler(store, oauth));

await listen(server, port);

console.log(
    `[local-backend] Mock backend listening at http://localhost:${port}`,
);
console.log(`[local-backend] State file: ${store.filePath}`);
