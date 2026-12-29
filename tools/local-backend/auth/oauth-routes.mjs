import { loadProjectRegistry } from "../../projects/project-registry.mjs";
import { workflowMaintainerProjects } from "../composition-state.mjs";
import {
    clearSessionCookie,
    HttpError,
    readJsonBody,
    requestSessionId,
    respondJson,
    sessionCookie,
    toMessage,
} from "../http/http.mjs";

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
                const bearerMode =
                    req.headers["x-showcase-session-mode"] === "bearer";
                respondJson(
                    req,
                    res,
                    200,
                    {
                        expiresAt: result.expiresAt,
                        ...(bearerMode
                            ? { sessionToken: result.sessionId }
                            : {}),
                    },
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
                let maintainerProjects;
                try {
                    maintainerProjects = workflowMaintainerProjects(
                        loadProjectRegistry(),
                        session,
                    );
                } catch {
                    maintainerProjects = [];
                }
                respondJson(req, res, 200, {
                    ...session,
                    workflowMaintainerProjects: maintainerProjects,
                });
            },
        },
        {
            method: "GET",
            path: "/api/admin/oauth/tokens",
            handler: async ({ req, res }) => {
                const { sessionId, session } = await getSession(req);
                if (!session || !sessionId) {
                    throw new HttpError(401, "Not authenticated.");
                }
                if (session.role !== "workspace-admin") {
                    throw new HttpError(
                        403,
                        "Inspecting OAuth tokens requires the workspace-admin role.",
                    );
                }
                const tokens = oauth.readSessionTokens(sessionId);
                if (!tokens) {
                    throw new HttpError(
                        404,
                        "OAuth tokens are not available for this session.",
                    );
                }
                respondJson(req, res, 200, tokens);
            },
        },
        {
            method: "POST",
            path: "/api/oauth/revoke",
            handler: async ({ req, res }) => {
                const sessionId = requestSessionId(req);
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
