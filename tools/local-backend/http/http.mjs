import { DateService } from "../../date-service.mjs";

export const SESSION_COOKIE_NAME = "showcase_mock_session";
const MAX_BODY_BYTES = 1024 * 1024;

export class HttpError extends Error {
    constructor(status, message, details = []) {
        super(message);
        this.status = status;
        this.details = details;
    }
}

export function toMessage(error) {
    return error instanceof Error ? error.message : "Request failed.";
}

function configuredAllowedOrigins() {
    return (process.env["LOCAL_BACKEND_ALLOWED_ORIGINS"] ?? "")
        .split(",")
        .map((origin) => origin.trim())
        .filter((origin) => origin.length > 0);
}

function isAllowedOrigin(origin) {
    if (/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) {
        return true;
    }
    return configuredAllowedOrigins().includes(origin);
}

export function corsHeaders(req) {
    const origin = req.headers.origin;
    if (!origin || !isAllowedOrigin(origin)) {
        return {};
    }
    return {
        "access-control-allow-origin": origin,
        "access-control-allow-credentials": "true",
        "access-control-allow-methods": "GET,POST,PUT,DELETE,OPTIONS",
        "access-control-allow-headers":
            "content-type, authorization, x-showcase-session-mode",
        "access-control-allow-private-network": "true",
        vary: "Origin",
    };
}

export function respondJson(req, res, status, value, extraHeaders = {}) {
    res.writeHead(status, {
        "content-type": "application/json; charset=utf-8",
        "cache-control": "no-store",
        ...corsHeaders(req),
        ...extraHeaders,
    });
    res.end(`${JSON.stringify(value)}\n`);
}

export async function readJsonBody(req) {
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

export function requestSessionId(req) {
    const authorization = req.headers.authorization;
    if (typeof authorization === "string") {
        const match = authorization.match(/^Bearer\s+(.+)$/i);
        if (match) {
            return match[1].trim();
        }
    }
    return parseCookies(req)[SESSION_COOKIE_NAME] ?? null;
}

export function parseCookies(req) {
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

export function sessionCookie(sessionId, expiresAt) {
    const maxAge = Math.max(
        0,
        Math.floor((expiresAt - DateService.nowMillis()) / 1000),
    );
    return `${SESSION_COOKIE_NAME}=${encodeURIComponent(sessionId)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}`;
}

export function clearSessionCookie() {
    return `${SESSION_COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`;
}
