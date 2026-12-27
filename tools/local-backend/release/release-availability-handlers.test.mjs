import assert from "node:assert/strict";
import test from "node:test";
import { HttpError } from "../http/http.mjs";
import {
    createReleaseRoutesFor,
    createReleaseSession,
    createReleaseState,
    createReleaseStore,
    invokeReleaseRoute,
} from "./release-test-helpers.mjs";

test("widget availability writes reject non-object payloads before saving", async () => {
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
            "/api/environments/:environment/disabled-widgets/:widgetType",
            {
                state,
                params: {
                    environment: "development",
                    widgetType: "security-search",
                },
                body: null,
            },
        ),
        (error) =>
            error instanceof HttpError &&
            error.status === 400 &&
            error.message ===
                "Widget availability payload must be an object.",
    );
    assert.equal(store.saveCalls, 0);
});

test("widget availability writes map authorization failures without saving", async () => {
    const state = createReleaseState();
    const store = createReleaseStore();
    const routes = createReleaseRoutesFor(createReleaseSession(), store);
    await assert.rejects(
        invokeReleaseRoute(
            routes,
            "PUT",
            "/api/environments/:environment/disabled-widgets/:widgetType",
            {
                state,
                params: {
                    environment: "development",
                    widgetType: "security-search",
                },
                body: {
                    disabled: true,
                    expectedCatalogueRevision: 1,
                    reason: "maintenance",
                },
            },
        ),
        (error) =>
            error instanceof HttpError &&
            error.status === 403 &&
            error.message ===
                "Disabling or restoring a widget requires a core maintainer team.",
    );
    assert.equal(store.saveCalls, 0);
});

test("widget availability writes update disabled entries and catalogue revisions", async () => {
    const state = createReleaseState();
    const store = createReleaseStore();
    const routes = createReleaseRoutesFor(
        createReleaseSession(["team-core"]),
        store,
    );
    const path =
        "/api/environments/:environment/disabled-widgets/:widgetType";
    const params = {
        environment: "development",
        widgetType: "security-search",
    };
    const disabled = await invokeReleaseRoute(routes, "PUT", path, {
        state,
        params,
        body: {
            disabled: true,
            expectedCatalogueRevision: 1,
            reason: "maintenance",
        },
    });
    assert.equal(disabled.status, 200);
    assert.equal(disabled.body.catalogueRevision, 2);
    assert.equal(disabled.body.disabledWidgets.length, 1);
    assert.equal(disabled.body.disabledWidgets[0].environment, "development");
    assert.equal(
        disabled.body.disabledWidgets[0].widgetType,
        "security-search",
    );
    assert.equal(disabled.body.disabledWidgets[0].projectId, "issuer-research");
    assert.equal(
        disabled.body.disabledWidgets[0].releaseId,
        "issuer-research-1.2.0",
    );
    assert.equal(disabled.body.disabledWidgets[0].reason, "maintenance");
    assert.equal(disabled.body.disabledWidgets[0].disabledBy, "tester");
    assert.equal(
        typeof disabled.body.disabledWidgets[0].disabledAt,
        "string",
    );
    assert.equal(disabled.body.audit.action, "disable");
    assert.equal(disabled.body.audit.widgetType, "security-search");
    assert.equal(disabled.body.audit.catalogueRevision, 2);
    assert.equal(store.saveCalls, 1);

    const restored = await invokeReleaseRoute(routes, "PUT", path, {
        state,
        params,
        body: {
            disabled: false,
            expectedCatalogueRevision: 2,
            reason: "maintenance complete",
        },
    });
    assert.equal(restored.status, 200);
    assert.equal(restored.body.catalogueRevision, 3);
    assert.deepEqual(restored.body.disabledWidgets, []);
    assert.equal(restored.body.audit.action, "restore");
    assert.equal(restored.body.audit.reason, "maintenance complete");
    assert.equal(store.saveCalls, 2);
});
