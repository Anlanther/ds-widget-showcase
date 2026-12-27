import assert from "node:assert/strict";
import test from "node:test";
import { buildEffectiveAccess } from "../auth/access-rules.mjs";
import { createSeedCatalog } from "../catalog/app-catalog.seed.mjs";
import { createCompositionRoutes } from "./composition-routes.mjs";
import { ensureCompositionState } from "../composition-state.mjs";
import { createSeedCompositionState } from "../compositions.mjs";
import { HttpError } from "../http/http.mjs";
import { createSeedReleaseState } from "../releases.mjs";

function createSeedState() {
    const state = {
        catalog: createSeedCatalog(),
        ...createSeedCompositionState(),
        ...createSeedReleaseState(),
    };
    ensureCompositionState(state);
    return state;
}

function createVisibilityState() {
    return {
        compositions: {
            seeded: true,
            definitions: [
                {
                    workflowId: "visible-workflow",
                    appId: "app-visible",
                    workspaces: [
                        { key: "main", widgetTypes: [] },
                        { key: "secret", widgetTypes: [] },
                        { key: "locked", widgetTypes: [] },
                    ],
                },
                {
                    workflowId: "hidden-workflow",
                    appId: "app-hidden",
                    workspaces: [{ key: "main", widgetTypes: [] }],
                },
            ],
        },
        compositionPublications: {
            seeded: true,
            environments: {
                development: {
                    environment: "development",
                    publications: [
                        {
                            workflowId: "visible-workflow",
                            publicationRevision: 2,
                        },
                        {
                            workflowId: "hidden-workflow",
                            publicationRevision: 1,
                        },
                        {
                            workflowId: "missing-workflow",
                            publicationRevision: 1,
                        },
                    ],
                },
            },
        },
        catalogues: {
            seeded: true,
            snapshots: {
                development: {
                    environment: "development",
                    catalogueRevision: 7,
                    entries: [],
                },
            },
        },
    };
}

function createSearchState() {
    return {
        catalog: { seeded: true, apps: [] },
        catalogues: {
            seeded: true,
            snapshots: {
                development: {
                    environment: "development",
                    catalogueRevision: 11,
                    entries: [
                        {
                            widgetType: "alpha-widget",
                            container: "alpha-container",
                            projectId: "issuer-research",
                            releaseId: "1.0.0",
                            version: "1.0.0",
                            metadata: {
                                name: "Alpha Widget",
                                description: "Tracks research signals",
                                category: "Core",
                                tags: ["signal"],
                                publishes: ["alpha.updated.v1"],
                                subscribes: ["shared.selection.v1"],
                            },
                        },
                        {
                            widgetType: "beta-widget",
                            container: "beta-container",
                            projectId: "portfolio-exposure",
                            releaseId: "1.0.0",
                            version: "1.0.0",
                            disabled: true,
                            metadata: {
                                name: "Beta Widget",
                                description: "Portfolio overview",
                                category: "Core",
                                tags: [],
                                publishes: [],
                                subscribes: [],
                            },
                        },
                    ],
                },
            },
        },
    };
}

function createStore() {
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

function createSession(teams = [], groups = []) {
    return {
        user: { id: "tester" },
        teams,
        access: buildEffectiveAccess(groups),
    };
}

function createRestrictedSession() {
    const session = createSession();
    session.access = {
        apps: { "app-hidden": { level: "hidden" } },
        workspaces: {
            "app:app-visible:secret": { level: "hidden" },
            "app:app-visible:locked": { level: "locked" },
        },
    };
    return session;
}

function createRequest({ method = "GET", url = "/", body } = {}) {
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
        writeHead(status) {
            response.status = status;
        },
        end(payload) {
            response.body = JSON.parse(payload);
        },
    };
    return response;
}

function createRoutes(session, store = createStore()) {
    return {
        store,
        routes: createCompositionRoutes({
            store,
            requireSession: async () => session,
        }),
    };
}

function findRoute(routes, method, path) {
    const route = routes.find(
        (entry) => entry.method === method && entry.path === path,
    );
    assert.ok(route, `Expected route ${method} ${path}.`);
    return route;
}

async function invokeRoute(
    routes,
    method,
    path,
    { state, params = {}, body, url = "/" } = {},
) {
    const route = findRoute(routes, method, path);
    const response = createResponse();
    await route.handler({
        req: createRequest({ method, url, body }),
        res: response,
        state,
        params,
    });
    return { status: response.status, body: response.body };
}

test("environment composition reads filter definitions and attach publications", async () => {
    const state = createVisibilityState();
    const { routes } = createRoutes(createRestrictedSession());
    const response = await invokeRoute(
        routes,
        "GET",
        "/api/environments/:environment/compositions",
        {
            state,
            params: { environment: "development" },
        },
    );
    assert.equal(response.status, 200);
    assert.deepEqual(response.body, {
        environment: "development",
        catalogueRevision: 7,
        compositions: [
            {
                workflowId: "visible-workflow",
                appId: "app-visible",
                workspaces: [
                    { key: "main", widgetTypes: [] },
                    { key: "locked", widgetTypes: [] },
                ],
                publication: {
                    workflowId: "visible-workflow",
                    publicationRevision: 2,
                },
            },
        ],
    });
    await assert.rejects(
        invokeRoute(
            routes,
            "GET",
            "/api/environments/:environment/compositions",
            {
                state,
                params: { environment: "staging" },
            },
        ),
        (error) =>
            error instanceof HttpError &&
            error.status === 404 &&
            error.message === 'Catalogue snapshot "staging" was not found.',
    );
});

test("composition publications validate payloads and save published revisions", async () => {
    const state = createSeedState();
    const store = createStore();
    const { routes } = createRoutes(
        createSession(
            ["team-workflow-automation", "team-client-reporting"],
            ["showcase-members", "analytics"],
        ),
        store,
    );
    await assert.rejects(
        invokeRoute(
            routes,
            "PUT",
            "/api/environments/:environment/compositions/:workflowId",
            {
                state,
                params: {
                    environment: "development",
                    workflowId: "research-task-routing",
                },
                body: [],
            },
        ),
        (error) =>
            error instanceof HttpError &&
            error.status === 400 &&
            error.message === "Composition publish payload must be an object.",
    );
    const dryRun = await invokeRoute(
        routes,
        "PUT",
        "/api/environments/:environment/compositions/:workflowId",
        {
            state,
            params: {
                environment: "development",
                workflowId: "research-task-routing",
            },
            body: {
                expectedRevision: 1,
                expectedPublicationRevision: 1,
                dryRun: true,
            },
        },
    );
    assert.equal(dryRun.status, 200);
    assert.equal(dryRun.body.dryRun, true);
    assert.equal(store.saveCalls, 0);
    assert.equal(dryRun.body.definition.workflowId, "research-task-routing");
    assert.equal(dryRun.body.catalogueRevision, 1);

    const published = await invokeRoute(
        routes,
        "PUT",
        "/api/environments/:environment/compositions/:workflowId",
        {
            state,
            params: {
                environment: "development",
                workflowId: "research-task-routing",
            },
            body: {
                expectedRevision: 1,
                expectedPublicationRevision: 1,
            },
        },
    );
    assert.equal(published.status, 200);
    assert.equal(published.body.publication.publicationRevision, 2);
    assert.equal(published.body.definition.revision, 1);
    assert.equal(published.body.catalogueRevision, 1);
    assert.equal(store.saveCalls, 1);

    const unauthorized = createRoutes(createSession(), store);
    await assert.rejects(
        invokeRoute(
            unauthorized.routes,
            "PUT",
            "/api/environments/:environment/compositions/:workflowId",
            {
                state,
                params: {
                    environment: "development",
                    workflowId: "research-task-routing",
                },
                body: {
                    expectedRevision: 1,
                    expectedPublicationRevision: 2,
                },
            },
        ),
        (error) =>
            error instanceof HttpError &&
            error.status === 403 &&
            error.message ===
                'Publishing a "research-task-routing" composition requires a workflow maintainer team for that project.' &&
            Array.isArray(error.details) &&
            error.details.length === 0,
    );
});

test("catalogue search maps query aliases and filters entries", async () => {
    const state = createSearchState();
    const { routes } = createRoutes(createSession());
    const alias = await invokeRoute(
        routes,
        "GET",
        "/api/catalogues/:environment/search",
        {
            state,
            params: { environment: "development" },
            url: "/api/catalogues/development/search?query=research&domain=investment-research&project=issuer-research&publishes=alpha.updated.v1&subscribes=shared.selection.v1&available=true",
        },
    );
    assert.equal(alias.status, 200);
    assert.equal(alias.body.environment, "development");
    assert.equal(alias.body.catalogueRevision, 11);
    assert.equal(alias.body.query, "research");
    assert.equal(alias.body.total, 1);
    assert.deepEqual(alias.body.entries, [
        {
            ...state.catalogues.snapshots.development.entries[0],
            domainId: "investment-research",
            available: true,
        },
    ]);

    const disabledOnly = await invokeRoute(
        routes,
        "GET",
        "/api/catalogues/:environment/search",
        {
            state,
            params: { environment: "development" },
            url: "/api/catalogues/development/search?q=beta&available=false",
        },
    );
    assert.equal(disabledOnly.body.query, "beta");
    assert.deepEqual(
        disabledOnly.body.entries.map((entry) => entry.widgetType),
        ["beta-widget"],
    );
    assert.equal(disabledOnly.body.entries[0].available, false);

    await assert.rejects(
        invokeRoute(routes, "GET", "/api/catalogues/:environment/search", {
            state,
            params: { environment: "staging" },
        }),
        (error) =>
            error instanceof HttpError &&
            error.status === 404 &&
            error.message === 'Catalogue snapshot "staging" was not found.',
    );
});
