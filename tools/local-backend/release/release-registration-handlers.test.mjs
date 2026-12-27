import assert from "node:assert/strict";
import test from "node:test";
import { HttpError } from "../http/http.mjs";
import {
    createReleaseRoutesFor,
    createReleaseSession,
    createReleaseState,
    createReleaseStore,
    invokeReleaseRoute,
    releaseDescriptorFor,
} from "./release-test-helpers.mjs";

test("release registration rejects non-object payloads before saving", async () => {
    const state = createReleaseState();
    const store = createReleaseStore();
    const routes = createReleaseRoutesFor(
        createReleaseSession(["team-investment-research"]),
        store,
    );
    await assert.rejects(
        invokeReleaseRoute(routes, "POST", "/api/releases", {
            state,
            body: [],
        }),
        (error) =>
            error instanceof HttpError &&
            error.status === 400 &&
            error.message === "Release descriptor must be a JSON object.",
    );
    assert.equal(store.saveCalls, 0);
});

test("release registration validates descriptors, maps conflicts and saves new releases", async () => {
    const state = createReleaseState();
    const store = createReleaseStore();
    const routes = createReleaseRoutesFor(
        createReleaseSession(["team-investment-research"]),
        store,
    );
    await assert.rejects(
        invokeReleaseRoute(routes, "POST", "/api/releases", {
            state,
            body: { schemaVersion: 1 },
        }),
        (error) =>
            error instanceof HttpError &&
            error.status === 400 &&
            error.message ===
                "Release descriptor requires projectId and releaseId.",
    );

    const existing = releaseDescriptorFor(
        state,
        "issuer-research",
        "issuer-research-1.3.0",
    );
    await assert.rejects(
        invokeReleaseRoute(routes, "POST", "/api/releases", {
            state,
            body: structuredClone(existing),
        }),
        (error) =>
            error instanceof HttpError &&
            error.status === 409 &&
            error.message ===
                'Release "issuer-research-1.3.0" for project "issuer-research" already exists and is immutable.',
    );
    assert.equal(store.saveCalls, 0);

    const added = structuredClone(existing);
    added.releaseId = "issuer-research-1.4.0";
    for (const widget of added.widgets) {
        widget.version = "1.4.0";
        widget.remoteEntry = widget.remoteEntry.replace("/1.3.0/", "/1.4.0/");
    }
    const registered = await invokeReleaseRoute(
        routes,
        "POST",
        "/api/releases",
        {
            state,
            body: added,
        },
    );
    assert.equal(registered.status, 201);
    assert.deepEqual(registered.body, added);
    assert.equal(store.saveCalls, 1);
    assert.ok(
        releaseDescriptorFor(state, "issuer-research", "issuer-research-1.4.0"),
    );
    const audit = state.releaseAudit.entries.at(-1);
    assert.equal(audit.action, "register-release");
    assert.equal(audit.environment, null);
    assert.equal(audit.projectId, "issuer-research");
    assert.equal(audit.releaseId, "issuer-research-1.4.0");
    assert.equal(audit.actor, "tester");
    assert.deepEqual(audit.actorTeams, ["team-investment-research"]);
});

test("release registration maps authorization failures without saving", async () => {
    const state = createReleaseState();
    const store = createReleaseStore();
    const routes = createReleaseRoutesFor(createReleaseSession(), store);
    await assert.rejects(
        invokeReleaseRoute(routes, "POST", "/api/releases", {
            state,
            body: {
                schemaVersion: 1,
                projectId: "issuer-research",
                releaseId: "issuer-research-1.4.0",
            },
        }),
        (error) =>
            error instanceof HttpError &&
            error.status === 403 &&
            error.message ===
                'Registering a "issuer-research" release requires a project maintainer or reviewer team.',
    );
    assert.equal(store.saveCalls, 0);
});
