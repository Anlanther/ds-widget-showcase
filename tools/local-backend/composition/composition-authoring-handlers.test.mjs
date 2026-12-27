import assert from "node:assert/strict";
import test from "node:test";
import { buildEffectiveAccess } from "../auth/access-rules.mjs";
import { createSeedCatalog } from "../catalog/app-catalog.seed.mjs";
import { createCompositionRoutes } from "./composition-routes.mjs";
import {
    createCompositionExportDocument,
    ensureCompositionState,
    findCompositionDefinition,
    workflowMaintainerTeams,
} from "../composition-state.mjs";
import { createSeedCompositionState } from "../compositions.mjs";
import { HttpError } from "../http/http.mjs";
import { createSeedReleaseState } from "../releases.mjs";
import { loadProjectRegistry } from "../../projects/project-registry.mjs";

const EXPORTED_AT = "2026-12-27T00:00:00.000Z";

function createSeedContext() {
    const state = {
        catalog: createSeedCatalog(),
        ...createSeedCompositionState(),
        ...createSeedReleaseState(),
    };
    ensureCompositionState(state);
    return { state, registry: loadProjectRegistry() };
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
            environments: {},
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

function createRequest({ method = "GET", body } = {}) {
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
    { state, params = {}, body } = {},
) {
    const route = findRoute(routes, method, path);
    const response = createResponse();
    await route.handler({
        req: createRequest({ method, body }),
        res: response,
        state,
        params,
    });
    return { status: response.status, body: response.body };
}

function findMaintainerSession(context, workflowId) {
    const definition = findCompositionDefinition(context.state, workflowId);
    const record = context.registry.get(definition.ownerProjectId);
    const [team] = workflowMaintainerTeams(record);
    return createSession([team], ["showcase-admins"]);
}

test("composition reads omit hidden apps and workspaces", async () => {
    const state = createVisibilityState();
    const { routes } = createRoutes(createRestrictedSession());
    const list = await invokeRoute(routes, "GET", "/api/compositions", {
        state,
    });
    assert.equal(list.status, 200);
    assert.deepEqual(list.body, [
        {
            workflowId: "visible-workflow",
            appId: "app-visible",
            workspaces: [
                { key: "main", widgetTypes: [] },
                { key: "locked", widgetTypes: [] },
            ],
        },
    ]);
    assert.equal(state.compositions.definitions[0].workspaces.length, 3);

    const single = await invokeRoute(
        routes,
        "GET",
        "/api/compositions/:workflowId",
        {
            state,
            params: { workflowId: "visible-workflow" },
        },
    );
    assert.equal(single.status, 200);
    assert.deepEqual(single.body, list.body[0]);

    await assert.rejects(
        invokeRoute(routes, "GET", "/api/compositions/:workflowId", {
            state,
            params: { workflowId: "hidden-workflow" },
        }),
        (error) =>
            error instanceof HttpError &&
            error.status === 404 &&
            error.message === 'Composition "hidden-workflow" was not found.',
    );
    await assert.rejects(
        invokeRoute(routes, "GET", "/api/compositions/:workflowId", {
            state,
            params: { workflowId: "missing-workflow" },
        }),
        (error) =>
            error instanceof HttpError &&
            error.status === 404 &&
            error.message === 'Composition "missing-workflow" was not found.',
    );
});

test("composition exports include versioned documents and hide restricted definitions", async () => {
    const state = createVisibilityState();
    const { routes } = createRoutes(createRestrictedSession());
    const exported = await invokeRoute(
        routes,
        "GET",
        "/api/compositions/:workflowId/export",
        {
            state,
            params: { workflowId: "visible-workflow" },
        },
    );
    assert.equal(exported.status, 200);
    assert.equal(exported.body.kind, "composition-export");
    assert.equal(exported.body.exportVersion, 1);
    assert.equal(exported.body.workflowId, "visible-workflow");
    assert.equal(typeof exported.body.exportedAt, "string");
    assert.deepEqual(exported.body.definition, {
        workflowId: "visible-workflow",
        appId: "app-visible",
        workspaces: [
            { key: "main", widgetTypes: [] },
            { key: "locked", widgetTypes: [] },
        ],
    });
    await assert.rejects(
        invokeRoute(routes, "GET", "/api/compositions/:workflowId/export", {
            state,
            params: { workflowId: "hidden-workflow" },
        }),
        (error) =>
            error instanceof HttpError &&
            error.status === 404 &&
            error.message === 'Composition "hidden-workflow" was not found.',
    );
});

test("composition writes validate payloads before loading context", async () => {
    const state = createVisibilityState();
    const store = createStore();
    const { routes } = createRoutes(createSession(), store);
    await assert.rejects(
        invokeRoute(routes, "PUT", "/api/compositions/:workflowId", {
            state,
            params: { workflowId: "visible-workflow" },
            body: [],
        }),
        (error) =>
            error instanceof HttpError &&
            error.status === 400 &&
            error.message === "Composition write payload must be an object.",
    );
    await assert.rejects(
        invokeRoute(routes, "PUT", "/api/compositions/:workflowId", {
            state,
            params: { workflowId: "visible-workflow" },
            body: { expectedRevision: -1, definition: {} },
        }),
        (error) =>
            error instanceof HttpError &&
            error.status === 400 &&
            error.message ===
                "Composition writes require expectedRevision and a definition object.",
    );
    await assert.rejects(
        invokeRoute(routes, "PUT", "/api/compositions/:workflowId", {
            state,
            params: { workflowId: "visible-workflow" },
            body: { expectedRevision: 0, definition: "bad" },
        }),
        (error) =>
            error instanceof HttpError &&
            error.status === 400 &&
            error.message ===
                "Composition writes require expectedRevision and a definition object.",
    );
    assert.equal(store.saveCalls, 0);
});

test("composition writes save the updated definition and map revision conflicts", async () => {
    const context = createSeedContext();
    const definition = findCompositionDefinition(
        context.state,
        "research-workspace",
    );
    const store = createStore();
    const { routes } = createRoutes(
        findMaintainerSession(context, "research-workspace"),
        store,
    );
    const changed = structuredClone(definition);
    changed.workspaces[0].placements[0].x = 2;
    delete changed.revision;
    delete changed.updatedAt;
    const written = await invokeRoute(
        routes,
        "PUT",
        "/api/compositions/:workflowId",
        {
            state: context.state,
            params: { workflowId: "research-workspace" },
            body: {
                expectedRevision: definition.revision,
                definition: changed,
            },
        },
    );
    assert.equal(written.status, 200);
    assert.equal(written.body.workflowId, "research-workspace");
    assert.equal(written.body.revision, definition.revision + 1);
    assert.equal(store.saveCalls, 1);

    await assert.rejects(
        invokeRoute(routes, "PUT", "/api/compositions/:workflowId", {
            state: context.state,
            params: { workflowId: "research-workspace" },
            body: {
                expectedRevision: definition.revision,
                definition: changed,
            },
        }),
        (error) =>
            error instanceof HttpError &&
            error.status === 409 &&
            error.message ===
                `Composition revision conflict: expected ${definition.revision}, current revision is ${definition.revision + 1}.` &&
            Array.isArray(error.details) &&
            error.details.length === 0,
    );
    assert.equal(store.saveCalls, 1);
});

test("composition imports validate payloads and keep unchanged imports idempotent", async () => {
    const context = createSeedContext();
    const definition = findCompositionDefinition(
        context.state,
        "research-workspace",
    );
    const store = createStore();
    const { routes } = createRoutes(
        findMaintainerSession(context, "research-workspace"),
        store,
    );
    await assert.rejects(
        invokeRoute(routes, "POST", "/api/compositions/import", {
            state: context.state,
            body: [],
        }),
        (error) =>
            error instanceof HttpError &&
            error.status === 400 &&
            error.message === "Composition import payload must be an object.",
    );
    const document = createCompositionExportDocument(definition, {
        exportedAt: EXPORTED_AT,
    });
    const unchanged = await invokeRoute(
        routes,
        "POST",
        "/api/compositions/import",
        {
            state: context.state,
            body: {
                document,
                expectedRevision: definition.revision,
            },
        },
    );
    assert.equal(unchanged.status, 200);
    assert.deepEqual(unchanged.body, {
        imported: false,
        unchanged: true,
        revision: definition.revision,
        definition,
    });
    assert.equal(store.saveCalls, 0);

    const changed = structuredClone(definition);
    changed.workspaces[0].placements[0].x = 3;
    delete changed.revision;
    delete changed.updatedAt;
    const dryRun = await invokeRoute(
        routes,
        "POST",
        "/api/compositions/import",
        {
            state: context.state,
            body: {
                document: createCompositionExportDocument(changed, {
                    exportedAt: EXPORTED_AT,
                }),
                expectedRevision: definition.revision,
                dryRun: true,
            },
        },
    );
    assert.equal(dryRun.status, 200);
    assert.equal(dryRun.body.imported, true);
    assert.equal(dryRun.body.unchanged, false);
    assert.equal(dryRun.body.dryRun, true);
    assert.equal(dryRun.body.revision, definition.revision + 1);
    assert.equal(store.saveCalls, 0);
    assert.equal(
        findCompositionDefinition(context.state, "research-workspace")
            .workspaces[0].placements[0].x,
        definition.workspaces[0].placements[0].x,
    );

    await assert.rejects(
        invokeRoute(routes, "POST", "/api/compositions/import", {
            state: context.state,
            body: { document },
        }),
        (error) =>
            error instanceof HttpError &&
            error.status === 400 &&
            error.message === "Composition import requires expectedRevision.",
    );
});
