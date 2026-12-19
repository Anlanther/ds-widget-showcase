import {
    clearSessionCookie,
    HttpError,
    parseCookies,
    readJsonBody,
    respondJson,
    sessionCookie,
    SESSION_COOKIE_NAME,
    toMessage,
} from "./http.mjs";

export function createOAuthRoutes({ store, oauth, getSession }) {
    return [
        {
            method: "GET",
            path: "/api/health",
            handler: ({ req, res }) => {
                respondJson(req, res, 200, { ok: true });
            },
        },
        {
            method: "GET",
            path: "/api/oauth/personas",
            handler: ({ req, res }) => {
                respondJson(req, res, 200, oauth.personas);
            },
        },
        {
            method: "POST",
            path: "/api/oauth/authorize",
            handler: async ({ req, res }) => {
                const body = await readJsonBody(req);
                try {
                    respondJson(req, res, 200, oauth.authorize(body));
                } catch (error) {
                    throw new HttpError(400, toMessage(error));
                }
            },
        },
        {
            method: "POST",
            path: "/api/oauth/token",
            handler: async ({ req, res }) => {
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
            },
        },
        {
            method: "GET",
            path: "/api/oauth/session",
            handler: async ({ req, res }) => {
                const { session } = await getSession(req);
                if (!session) {
                    throw new HttpError(401, "Not authenticated.");
                }
                respondJson(req, res, 200, session);
            },
        },
        {
            method: "POST",
            path: "/api/oauth/revoke",
            handler: async ({ req, res }) => {
                const sessionId = parseCookies(req)[SESSION_COOKIE_NAME];
                const changed = sessionId
                    ? oauth.revokeSession(sessionId)
                    : false;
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
            },
        },
    ];
}
