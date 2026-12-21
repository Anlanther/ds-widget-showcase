import {
    corsHeaders,
    HttpError,
    requestSessionId,
    respondJson,
} from "./http.mjs";
import { createOAuthRoutes } from "./oauth-routes.mjs";
import { createUserRoutes } from "./user-routes.mjs";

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
        const match = routes.find(
            (entry) => entry.method === method && entry.path === pathname,
        );
        if (!match) {
            throw new HttpError(404, "Not found.");
        }
        await match.handler({ req, res, state });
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
