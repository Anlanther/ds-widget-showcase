import assert from "node:assert/strict";
import test from "node:test";
import { HttpError } from "../http/http.mjs";
import {
    createReleaseRoutesFor,
    createReleaseSession,
    createReleaseState,
    createReleaseStore,
    invokeReleaseRoute,
} from "./test-helpers.mjs";

test("release pointer writes reject non-object payloads before saving", async () => {
    const state = createReleaseState();
    const store = createReleaseStore();
    const routes = createReleaseRoutesFor(
        createReleaseSession(["team-core"]),
        store,
    );
    await assert.rejects(
        invokeReleaseRoute(
            routes,
            "PUT",
            "/api/environments/:environment/pointers/:projectId",
            {
                state,
                params: {
                    environment: "development",
                    projectId: "showcase-examples",
                },
                body: [],
            },
        ),
        (error) =>
            error instanceof HttpError &&
            error.status === 400 &&
            error.message ===
                "Release pointer write payload must be an object.",
    );
    await assert.rejects(
        invokeReleaseRoute(
            routes,
            "POST",
            "/api/environments/:environment/pointers/:projectId/rollback",
            {
                state,
                params: {
                    environment: "development",
                    projectId: "showcase-examples",
                },
                body: "bad",
            },
        ),
        (error) =>
            error instanceof HttpError &&
            error.status === 400 &&
            error.message === "Release rollback payload must be an object.",
    );
    assert.equal(store.saveCalls, 0);
});

test("release pointer promotion maps authorization failures without saving", async () => {
    const state = createReleaseState();
    const store = createReleaseStore();
    const routes = createReleaseRoutesFor(createReleaseSession(), store);
    await assert.rejects(
        invokeReleaseRoute(
            routes,
            "PUT",
            "/api/environments/:environment/pointers/:projectId",
            {
                state,
                params: {
                    environment: "development",
                    projectId: "showcase-examples",
                },
                body: {
                    releaseId: "showcase-examples-1.1.0",
                    expectedRevision: 1,
                },
            },
        ),
        (error) =>
            error instanceof HttpError &&
            error.status === 403 &&
            error.message ===
                'Promoting a "showcase-examples" release to development requires a release approver team for that environment.',
    );
    assert.equal(store.saveCalls, 0);
});

test("release pointer promotion saves updates and maps revision conflicts", async () => {
    const state = createReleaseState();
    const store = createReleaseStore();
    const routes = createReleaseRoutesFor(
        createReleaseSession(["team-core"]),
        store,
    );
    const promoted = await invokeReleaseRoute(
        routes,
        "PUT",
        "/api/environments/:environment/pointers/:projectId",
        {
            state,
            params: {
                environment: "development",
                projectId: "showcase-examples",
            },
            body: {
                releaseId: "showcase-examples-1.1.0",
                expectedRevision: 1,
                reason: "pilot update",
            },
        },
    );
    assert.equal(promoted.status, 200);
    assert.equal(promoted.body.pointer.releaseId, "showcase-examples-1.1.0");
    assert.equal(
        promoted.body.pointer.previousReleaseId,
        "showcase-examples-1.2.0",
    );
    assert.equal(promoted.body.pointer.revision, 2);
    assert.equal(promoted.body.pointer.updatedBy, "tester");
    assert.deepEqual(promoted.body.pointer.approvedBy, [
        "team-core",
    ]);
    assert.equal(promoted.body.pointer.reason, "pilot update");
    assert.equal(promoted.body.catalogueRevision, 2);
    assert.equal(promoted.body.audit.action, "promote");
    assert.equal(promoted.body.audit.releaseId, "showcase-examples-1.1.0");
    assert.equal(
        promoted.body.audit.previousReleaseId,
        "showcase-examples-1.2.0",
    );
    assert.equal(promoted.body.audit.catalogueRevision, 2);
    assert.equal(store.saveCalls, 1);
    assert.equal(
        state.catalogues.snapshots.development.catalogueRevision,
        2,
    );

    await assert.rejects(
        invokeReleaseRoute(
            routes,
            "PUT",
            "/api/environments/:environment/pointers/:projectId",
            {
                state,
                params: {
                    environment: "development",
                    projectId: "showcase-examples",
                },
                body: {
                    releaseId: "showcase-examples-1.1.0",
                    expectedRevision: 1,
                },
            },
        ),
        (error) =>
            error instanceof HttpError &&
            error.status === 409 &&
            error.message ===
                "Release pointer revision conflict: expected 1, current revision is 2." &&
            Array.isArray(error.details) &&
            error.details.length === 0,
    );
    assert.equal(store.saveCalls, 1);
});

test("release pointer rollback restores the previous release and records audit", async () => {
    const state = createReleaseState();
    const store = createReleaseStore();
    const routes = createReleaseRoutesFor(
        createReleaseSession(["team-core"]),
        store,
    );
    const params = {
        environment: "development",
        projectId: "showcase-examples",
    };
    const rollbackPath =
        "/api/environments/:environment/pointers/:projectId/rollback";
    await assert.rejects(
        invokeReleaseRoute(routes, "POST", rollbackPath, {
            state,
            params,
            body: { expectedRevision: 1 },
        }),
        (error) =>
            error instanceof HttpError &&
            error.status === 400 &&
            error.message ===
                'Project "showcase-examples" has no previous release to restore in development.',
    );
    assert.equal(store.saveCalls, 0);

    await invokeReleaseRoute(
        routes,
        "PUT",
        "/api/environments/:environment/pointers/:projectId",
        {
            state,
            params,
            body: {
                releaseId: "showcase-examples-1.1.0",
                expectedRevision: 1,
            },
        },
    );
    const rolledBack = await invokeReleaseRoute(routes, "POST", rollbackPath, {
        state,
        params,
        body: { expectedRevision: 2, reason: "regression" },
    });
    assert.equal(rolledBack.status, 200);
    assert.equal(rolledBack.body.pointer.releaseId, "showcase-examples-1.2.0");
    assert.equal(
        rolledBack.body.pointer.previousReleaseId,
        "showcase-examples-1.1.0",
    );
    assert.equal(rolledBack.body.pointer.revision, 3);
    assert.equal(rolledBack.body.pointer.reason, "regression");
    assert.equal(rolledBack.body.catalogueRevision, 3);
    assert.equal(rolledBack.body.audit.action, "rollback");
    assert.equal(rolledBack.body.audit.fromReleaseId, "showcase-examples-1.1.0");
    assert.equal(rolledBack.body.audit.toReleaseId, "showcase-examples-1.2.0");
    assert.equal(
        rolledBack.body.audit.failedReleaseId,
        "showcase-examples-1.1.0",
    );
    assert.equal(rolledBack.body.audit.reason, "regression");
    assert.equal(store.saveCalls, 2);
});
