import {
    corsHeaders,
    HttpError,
    requestSessionId,
    respondJson,
} from "./http.mjs";
import { createCatalogRoutes } from "../catalog/catalog-routes.mjs";
import { createCompositionRoutes } from "../composition/composition-routes.mjs";
import { createOAuthRoutes } from "../auth/oauth-routes.mjs";
import { createAccessPolicyRoutes } from "../auth/access-policy-routes.mjs";
import { createProjectRoutes } from "../catalog/project-routes.mjs";
import { createReleaseRoutes } from "../release/release-routes.mjs";
import { createUserRoutes } from "../auth/user-routes.mjs";
import { createWidgetLifecycleRoutes } from "../widget-lifecycle/widget-lifecycle-routes.mjs";

function matchPath(pattern, pathname) {
    const patternSegments = pattern.split("/").filter(Boolean);
    const pathSegments = pathname.split("/").filter(Boolean);
    if (patternSegments.length !== pathSegments.length) {
        return null;
    }
    const params = {};
    for (let index = 0; index < patternSegments.length; index += 1) {
        const patternSegment = patternSegments[index];
        const pathSegment = pathSegments[index];
        if (patternSegment.startsWith(":")) {
            if (!pathSegment) {
                return null;
            }
            try {
                params[patternSegment.slice(1)] =
                    decodeURIComponent(pathSegment);
            } catch {
                return null;
            }
            continue;
        }
        if (patternSegment !== pathSegment) {
            return null;
        }
    }
    return params;
}

export function createRequestHandler(store, oauth) {
    async function getSession(req) {
        const sessionId = requestSessionId(req);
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

    const routes = [
        {
            method: "POST",
            path: "/api/dev/reset",
            handler: async ({ req, res }) => {
                await store.reset();
                respondJson(req, res, 200, { ok: true });
            },
        },
        ...createOAuthRoutes({ store, oauth, getSession }),
        ...createAccessPolicyRoutes({ store, requireSession }),
        ...createCatalogRoutes({ store, requireSession }),
        ...createCompositionRoutes({ store, requireSession }),
        ...createProjectRoutes({ requireSession }),
        ...createReleaseRoutes({ store, requireSession }),
        ...createWidgetLifecycleRoutes({ store, requireSession }),
        ...createUserRoutes({ store, requireSession }),
    ];

    async function route(req, res) {
        if (req.method === "OPTIONS") {
            res.writeHead(204, corsHeaders(req));
            res.end();
            return;
        }

        const { pathname } = new URL(req.url ?? "/", "http://localhost");
        const method = req.method ?? "GET";
        const state = store.getState();
        let match;
        let params = {};
        for (const entry of routes) {
            if (entry.method !== method) {
                continue;
            }
            const matched = matchPath(entry.path, pathname);
            if (matched) {
                match = entry;
                params = matched;
                break;
            }
        }
        if (!match) {
            throw new HttpError(404, "Not found.");
        }
        await match.handler({ req, res, state, params });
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
                const details = Array.isArray(error.details)
                    ? error.details
                    : [];
                respondJson(req, res, error.status, {
                    error: error.message,
                    ...(details.length > 0 ? { details } : {}),
                });
                return;
            }
            console.error("[local-backend] Request failed:", error);
            respondJson(req, res, 500, {
                error: "Local backend request failed.",
            });
        }
    };
}
