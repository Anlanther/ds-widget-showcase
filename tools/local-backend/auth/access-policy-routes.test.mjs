import assert from "node:assert/strict";
import test from "node:test";
import { HttpError } from "../http/http.mjs";
import { createSeedCatalog } from "../catalog/app-catalog.seed.mjs";
import { createSeedAccessPolicyState } from "./access-policy.mjs";
import { createAccessPolicyRoutes } from "./access-policy-routes.mjs";

function createRequest(method, url, body) {
    return {
        method,
        url,
        headers: {},
        async *[Symbol.asyncIterator]() {
            if (body !== undefined) {
                yield Buffer.from(JSON.stringify(body));
            }
        },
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

function createRoutes(session) {
    const saved = [];
    return {
        saved,
        routes: createAccessPolicyRoutes({
            store: {
                save: async () => {
                    saved.push(true);
                },
            },
            requireSession: async () => session,
        }),
    };
}

async function invoke(routes, { method, path, params = {}, body, state }) {
    const route = routes.find(
        (entry) => entry.method === method && entry.path === path,
    );
    assert.ok(route);
    const response = createResponse();
    await route.handler({
        req: createRequest(method, path, body),
        res: response,
        state,
        params,
    });
    return response;
}

const ADMIN = { capabilities: { manageAccess: true } };
const VIEWER = { capabilities: { manageAccess: false } };

test("access policy routes enforce manageAccess and upsert policies", async () => {
    const state = {
        catalog: createSeedCatalog(),
        accessPolicies: createSeedAccessPolicyState(),
    };
    const admin = createRoutes(ADMIN);
    const initial = await invoke(admin.routes, {
        method: "GET",
        path: "/api/access-policies",
        state,
    });
    assert.equal(initial.status, 200);
    assert.equal(initial.body.revision, 1);
    assert.ok(initial.body.targets.apps.length > 0);
    assert.ok(initial.body.principals.roles.includes("workspace-admin"));

    const viewer = createRoutes(VIEWER);
    await assert.rejects(
        invoke(viewer.routes, {
            method: "GET",
            path: "/api/access-policies",
            state,
        }),
        (error) => error instanceof HttpError && error.status === 403,
    );

    const saved = await invoke(admin.routes, {
        method: "PUT",
        path: "/api/access-policies",
        state,
        body: {
            expectedRevision: 1,
            policy: {
                resource: {
                    kind: "workspace",
                    appId: "builtin:core-dashboard",
                    workspaceKey: "typical-dashboard",
                },
                rules: [
                    {
                        level: "readOnly",
                        roles: ["workspace-viewer"],
                        reason: "view only",
                    },
                ],
            },
        },
    });
    assert.equal(saved.status, 200);
    assert.equal(saved.body.revision, 2);
    assert.equal(
        saved.body.policy.id,
        "workspace:builtin:core-dashboard:typical-dashboard",
    );
    assert.equal(admin.saved.length, 1);

    await assert.rejects(
        invoke(admin.routes, {
            method: "PUT",
            path: "/api/access-policies",
            state,
            body: {
                expectedRevision: 1,
                policy: {
                    resource: { kind: "app", appId: "builtin:core-dashboard" },
                    rules: [],
                },
            },
        }),
        (error) => error instanceof HttpError && error.status === 409,
    );

    const removed = await invoke(admin.routes, {
        method: "DELETE",
        path: "/api/access-policies/:policyId",
        state,
        params: {
            policyId: "workspace:builtin:core-dashboard:typical-dashboard",
        },
        body: { expectedRevision: 2 },
    });
    assert.equal(removed.status, 200);
    assert.equal(removed.body.revision, 3);
});
