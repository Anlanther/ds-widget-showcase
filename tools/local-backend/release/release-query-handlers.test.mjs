import assert from "node:assert/strict";
import test from "node:test";
import { HttpError } from "../http/http.mjs";
import {
    createReleaseRoutesFor,
    createReleaseSession,
    createReleaseState,
    invokeReleaseRoute,
} from "./release-test-helpers.mjs";

test("release reads return descriptors, audit entries, pointers and availability records", async () => {
    const state = createReleaseState();
    state.disabledWidgets.entries = [
        { environment: "development", widgetType: "security-search" },
        { environment: "preview", widgetType: "credit-ratings" },
    ];
    const routes = createReleaseRoutesFor(createReleaseSession());

    const releases = await invokeReleaseRoute(routes, "GET", "/api/releases", {
        state,
    });
    assert.equal(releases.status, 200);
    assert.deepEqual(releases.body, state.releases.descriptors);

    const audit = await invokeReleaseRoute(
        routes,
        "GET",
        "/api/releases/audit",
        {
            state,
        },
    );
    assert.equal(audit.status, 200);
    assert.deepEqual(audit.body, []);

    const descriptor = state.releases.descriptors.find(
        (item) =>
            item.projectId === "issuer-research" &&
            item.releaseId === "issuer-research-1.2.0",
    );
    const singleRelease = await invokeReleaseRoute(
        routes,
        "GET",
        "/api/releases/:projectId/:releaseId",
        {
            state,
            params: {
                projectId: "issuer-research",
                releaseId: "issuer-research-1.2.0",
            },
        },
    );
    assert.equal(singleRelease.status, 200);
    assert.deepEqual(singleRelease.body, descriptor);

    await assert.rejects(
        invokeReleaseRoute(
            routes,
            "GET",
            "/api/releases/:projectId/:releaseId",
            {
                state,
                params: {
                    projectId: "issuer-research",
                    releaseId: "issuer-research-9.9.9",
                },
            },
        ),
        (error) =>
            error instanceof HttpError &&
            error.status === 404 &&
            error.message === "Release descriptor was not found.",
    );

    const pointers = await invokeReleaseRoute(
        routes,
        "GET",
        "/api/environments/:environment/pointers",
        {
            state,
            params: { environment: "development" },
        },
    );
    assert.equal(pointers.status, 200);
    assert.equal(pointers.body.environment, "development");
    assert.deepEqual(pointers.body.pointers, [
        ...state.releasePointers.environments.development.pointers,
    ]);

    const pointer = await invokeReleaseRoute(
        routes,
        "GET",
        "/api/environments/:environment/pointers/:projectId",
        {
            state,
            params: {
                environment: "development",
                projectId: "issuer-research",
            },
        },
    );
    assert.equal(pointer.status, 200);
    assert.equal(pointer.body.releaseId, "issuer-research-1.2.0");

    await assert.rejects(
        invokeReleaseRoute(
            routes,
            "GET",
            "/api/environments/:environment/pointers/:projectId",
            {
                state,
                params: { environment: "development", projectId: "missing" },
            },
        ),
        (error) =>
            error instanceof HttpError &&
            error.status === 404 &&
            error.message === "Release pointer was not found.",
    );

    const disabled = await invokeReleaseRoute(
        routes,
        "GET",
        "/api/environments/:environment/disabled-widgets",
        {
            state,
            params: { environment: "development" },
        },
    );
    assert.equal(disabled.status, 200);
    assert.deepEqual(disabled.body, {
        environment: "development",
        entries: [
            { environment: "development", widgetType: "security-search" },
        ],
    });
});

test("release catalogue reads filter hidden widgets for the session", async () => {
    const state = createReleaseState();
    const snapshot = state.catalogues.snapshots.development;
    const routes = createReleaseRoutesFor(
        createReleaseSession([], ["restricted"], {
            policies: [
                {
                    id: "widget:showcase-console",
                    resource: {
                        kind: "widget",
                        widgetType: "showcase-console",
                    },
                    rules: [{ level: "hidden", groups: ["restricted"] }],
                },
            ],
        }),
    );

    const catalogue = await invokeReleaseRoute(
        routes,
        "GET",
        "/api/catalogues/:environment",
        {
            state,
            params: { environment: "development" },
        },
    );
    assert.equal(catalogue.status, 200);
    assert.equal(catalogue.body.environment, "development");
    assert.equal(catalogue.body.catalogueRevision, snapshot.catalogueRevision);
    const widgetTypes = catalogue.body.entries.map((entry) => entry.widgetType);
    assert.ok(widgetTypes.includes("security-search"));
    assert.equal(widgetTypes.includes("showcase-console"), false);
    assert.ok(widgetTypes.includes("credit-ratings"));
    assert.ok(widgetTypes.includes("portfolio-exposure"));
    assert.equal(
        state.catalogues.snapshots.development.entries.length,
        snapshot.entries.length,
    );

    await assert.rejects(
        invokeReleaseRoute(routes, "GET", "/api/catalogues/:environment", {
            state,
            params: { environment: "staging" },
        }),
        (error) =>
            error instanceof HttpError &&
            error.status === 404 &&
            error.message === 'Catalogue snapshot "staging" was not found.',
    );

    const unfiltered = await invokeReleaseRoute(
        routes,
        "GET",
        "/api/catalogues/:environment",
        {
            state: { ...state, catalog: undefined },
            params: { environment: "development" },
        },
    );
    assert.equal(unfiltered.status, 200);
    assert.deepEqual(
        unfiltered.body.entries.map((entry) => entry.widgetType),
        snapshot.entries
            .map((entry) => entry.widgetType)
            .filter((widgetType) => widgetType !== "showcase-console"),
    );
});
