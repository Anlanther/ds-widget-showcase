import assert from "node:assert/strict";
import { buildEffectiveAccess } from "../auth/access-rules.mjs";
import { createSeedCatalog } from "../catalog/app-catalog.seed.mjs";
import { createReleaseRoutes } from "./release-routes.mjs";
import { createSeedReleaseState } from "../releases.mjs";

export function createReleaseState() {
    return {
        catalog: createSeedCatalog(),
        ...createSeedReleaseState(),
    };
}

export function createReleaseStore() {
    let saveCalls = 0;
    return {
        get saveCalls() {
            return saveCalls;
        },
        async save() {
            saveCalls += 1;
        },
    };
}

export function createReleaseSession(teams = [], groups = [], policyState) {
    return {
        user: { id: "tester" },
        teams,
        access: buildEffectiveAccess(groups, policyState),
    };
}

export function createReleaseRequest({ method = "GET", body } = {}) {
    return {
        method,
        url: "/",
        headers: {},
        async *[Symbol.asyncIterator]() {
            if (body !== undefined) {
                yield Buffer.from(JSON.stringify(body));
            }
        },
    };
}

export function createReleaseResponse() {
    const response = {
        status: undefined,
        body: undefined,
        writeHead(status) {
            response.status = status;
        },
        end(payload) {
            response.body = JSON.parse(payload);
        },
    };
    return response;
}

export function createReleaseRoutesFor(session, store) {
    return createReleaseRoutes({
        store,
        requireSession: async () => session,
    });
}

export function findReleaseRoute(routes, method, path) {
    const route = routes.find(
        (entry) => entry.method === method && entry.path === path,
    );
    assert.ok(route, `Expected route ${method} ${path}.`);
    return route;
}

export async function invokeReleaseRoute(
    routes,
    method,
    path,
    { state, params = {}, body } = {},
) {
    const route = findReleaseRoute(routes, method, path);
    const response = createReleaseResponse();
    await route.handler({
        req: createReleaseRequest({ method, body }),
        res: response,
        state,
        params,
    });
    return { status: response.status, body: response.body };
}

export function releaseDescriptorFor(state, projectId, releaseId) {
    return state.releases.descriptors.find(
        (descriptor) =>
            descriptor.projectId === projectId &&
            descriptor.releaseId === releaseId,
    );
}
