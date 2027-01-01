import assert from "node:assert/strict";
import test from "node:test";
import { DateService } from "../../../date-service.mjs";
import { HttpError } from "../../http/http.mjs";
import { createMockOAuth } from "./mock-oauth.mjs";
import { createOAuthRoutes } from "./oauth-routes.mjs";

const ADMIN_SESSION = { role: "workspace-admin" };
const NON_ADMIN_SESSION = { role: "guest" };

function createRequest() {
    return {
        method: "GET",
        url: "/api/admin/oauth/tokens",
        headers: {},
    };
}

function createResponse() {
    const response = {
        status: undefined,
        body: undefined,
        headers: {},
        writeHead(status, headers = {}) {
            response.status = status;
            response.headers = headers;
        },
        end(payload) {
            response.body = payload ? JSON.parse(payload) : undefined;
        },
    };
    return response;
}

function createHarness({ session = ADMIN_SESSION, record } = {}) {
    const sessionId = "session-1";
    const state = {
        sessions: record
            ? {
                  [sessionId]: record,
              }
            : {},
    };
    const oauth = createMockOAuth(state);
    const routes = createOAuthRoutes({
        store: { save: async () => undefined },
        oauth,
        getSession: async () => ({
            sessionId: session ? sessionId : null,
            session,
        }),
    });
    return { routes, sessionId };
}

async function invokeAdminTokens({ session = ADMIN_SESSION, record } = {}) {
    const { routes, sessionId } = createHarness({ session, record });
    const route = routes.find(
        (entry) =>
            entry.method === "GET" && entry.path === "/api/admin/oauth/tokens",
    );
    assert.ok(route, "Expected the admin OAuth token route.");
    const response = createResponse();
    await route.handler({
        req: createRequest(),
        res: response,
        state: {},
        params: {},
    });
    return { status: response.status, body: response.body, sessionId };
}

const ACTIVE_RECORD = {
    accessToken: "access-token-1",
    personaId: "admin",
    expiresAt: DateService.nowMillis() + 60_000,
};

test("admin token reads return the current session token set", async () => {
    const result = await invokeAdminTokens({ record: ACTIVE_RECORD });

    assert.equal(result.status, 200);
    assert.deepEqual(result.body, {
        tokenType: "Bearer",
        sessionToken: "session-1",
        accessToken: "access-token-1",
        expiresAt: ACTIVE_RECORD.expiresAt,
        clientId: "showcase",
        userId: "admin",
    });
});

test("admin token reads reject unauthenticated sessions", async () => {
    await assert.rejects(
        invokeAdminTokens({ session: null, record: ACTIVE_RECORD }),
        (error) =>
            error instanceof HttpError &&
            error.status === 401 &&
            error.message === "Not authenticated.",
    );
});

test("admin token reads reject non-admin sessions", async () => {
    await assert.rejects(
        invokeAdminTokens({
            session: NON_ADMIN_SESSION,
            record: ACTIVE_RECORD,
        }),
        (error) =>
            error instanceof HttpError &&
            error.status === 403 &&
            error.message ===
                "Inspecting OAuth tokens requires the workspace-admin role.",
    );
});

test("admin token reads return 404 when session tokens are unavailable", async () => {
    await assert.rejects(
        invokeAdminTokens({ record: undefined }),
        (error) =>
            error instanceof HttpError &&
            error.status === 404 &&
            error.message ===
                "OAuth tokens are not available for this session.",
    );
});
