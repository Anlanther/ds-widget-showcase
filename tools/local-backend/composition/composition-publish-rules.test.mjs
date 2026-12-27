import assert from "node:assert/strict";
import test from "node:test";
import {
    candidateCatalogueFromSnapshot,
    publishAccessErrors,
    publishAvailabilityErrors,
} from "./composition-publish-rules.mjs";

test("candidate catalogue entries carry capability defaults", () => {
    const catalogue = candidateCatalogueFromSnapshot({
        entries: [
            {
                widgetType: "alpha",
                projectId: "example-project",
                metadata: {
                    publishes: ["message.info"],
                    subscribes: ["message.filter"],
                },
            },
            {
                widgetType: "beta",
                projectId: "example-project",
            },
        ],
    });
    assert.deepEqual(catalogue, [
        {
            widgetType: "alpha",
            projectId: "example-project",
            publishes: ["message.info"],
            subscribes: ["message.filter"],
        },
        {
            widgetType: "beta",
            projectId: "example-project",
            publishes: [],
            subscribes: [],
        },
    ]);
    assert.deepEqual(candidateCatalogueFromSnapshot(undefined), []);
});

test("publish access errors flag restricted apps, workspaces, widgets and empty catalogs", () => {
    const definition = {
        appId: "research",
        workspaces: [
            { key: "main", widgetTypes: ["alpha"] },
            { key: "hidden", widgetTypes: ["beta"] },
        ],
    };
    const apps = [{ id: "research" }];
    assert.deepEqual(
        publishAccessErrors({
            definition,
            session: { access: {} },
            apps,
        }),
        [],
    );
    const errors = publishAccessErrors({
        definition,
        session: {
            access: {
                apps: { research: { level: "hidden" } },
                workspaces: {
                    "app:research:main": { level: "locked" },
                    "app:research:hidden": { level: "visible" },
                },
                widgets: {
                    "app:research:main": { alpha: { level: "hidden" } },
                },
            },
        },
        apps,
    });
    assert.deepEqual(errors, [
        'App "research" is restricted for this session.',
        'Workspace "main" in app "research" is restricted for this session.',
        'Widget type "alpha" in workspace "main" is restricted for this session.',
    ]);
    assert.deepEqual(
        publishAccessErrors({
            definition,
            session: { access: {} },
            apps: [],
        }),
        ["The shared app catalog is empty."],
    );
});

test("publish availability errors flag missing and disabled widgets", () => {
    const definition = {
        workspaces: [
            { key: "main", widgetTypes: ["alpha", "missing"] },
            { key: "other", widgetTypes: ["beta"] },
        ],
    };
    const snapshot = {
        entries: [
            { widgetType: "alpha" },
            { widgetType: "beta", disabled: true, disabledReason: "Maintenance" },
        ],
    };
    assert.deepEqual(
        publishAvailabilityErrors({
            definition,
            snapshot,
            environment: "development",
        }),
        [
            'Widget type "missing" in workspace "main" is unavailable in environment "development".',
            'Widget type "beta" in workspace "other" is unavailable in environment "development": Maintenance.',
        ],
    );
    assert.deepEqual(
        publishAvailabilityErrors({
            definition: { workspaces: [{ key: "main", widgetTypes: ["alpha"] }] },
            snapshot: undefined,
            environment: "preview",
        }),
        [
            'Widget type "alpha" in workspace "main" is unavailable in environment "preview".',
        ],
    );
});
