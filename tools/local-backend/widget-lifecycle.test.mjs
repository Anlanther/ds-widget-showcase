import assert from "node:assert/strict";
import test from "node:test";
import {
    buildWidgetLifecycleReport,
    recordWidgetUsage,
} from "./widget-lifecycle.mjs";

function context() {
    const domainGroups = new Map([
        [
            "core",
            new Map([
                [
                    "examples",
                    {
                        id: "examples",
                        name: "Examples",
                        description: "Example widgets.",
                    },
                ],
            ]),
        ],
    ]);
    return {
        inventory: {
            widgets: [
                {
                    metadata: {
                        type: "alpha",
                        name: "Alpha",
                        description: "Alpha widget",
                        category: "Data",
                        tags: ["data"],
                        publishes: ["message.info"],
                        subscribes: [],
                        stateSchemaVersion: 1,
                    },
                    directory: "apps/widgets/core/examples/alpha",
                    projectId: "example-project",
                    domainId: "core",
                    widgetGroupDirectory: "examples",
                },
            ],
        },
        lifecycleRegistry: new Map([
            [
                "alpha",
                {
                    schemaVersion: 1,
                    widgetType: "alpha",
                    lifecycle: {
                        status: "deprecated",
                        reviewBy: "2027-01-31",
                        disposition: { kind: "remove" },
                    },
                },
            ],
        ]),
        projectRegistry: new Map([
            [
                "example-project",
                {
                    projectId: "example-project",
                    maintainers: ["team-core"],
                    reviewers: ["team-core"],
                    supportedEnvironments: ["development"],
                    supportRunbook: "configuration/docs/domain-ownership.md",
                },
            ],
        ]),
        domainGroups,
    };
}

function stateWithUsage() {
    return {
        users: {
            alice: {
                workspaceWidgets: {
                    "app:builtin:research:main": [
                        {
                            type: "alpha",
                            metadata: { uuid: "1", name: "Alpha" },
                        },
                    ],
                },
            },
        },
        compositions: {
            seeded: true,
            definitions: [
                {
                    workflowId: "research",
                    workspaces: [
                        {
                            placements: [
                                { placementId: "p1", widgetType: "alpha" },
                            ],
                        },
                    ],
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
                            workflowId: "research",
                            environment: "development",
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
                    catalogueRevision: 1,
                    entries: [
                        {
                            widgetType: "alpha",
                            releaseId: "release-1",
                            version: "1.0.0",
                            disabled: false,
                        },
                    ],
                },
            },
        },
    };
}

test("usage events aggregate renders, active users and failures", () => {
    const state = {};
    const knownWidgetTypes = new Set(["alpha"]);
    const first = recordWidgetUsage({
        state,
        environment: "development",
        widgetType: "alpha",
        event: "render",
        userId: "alice",
        nowIso: "2026-12-26T10:00:00.000Z",
        knownWidgetTypes,
    });
    assert.equal(first.ok, true);
    const second = recordWidgetUsage({
        state,
        environment: "development",
        widgetType: "alpha",
        event: "render",
        userId: "alice",
        nowIso: "2026-12-26T11:00:00.000Z",
        knownWidgetTypes,
    });
    assert.deepEqual(second.usage, {
        renders: 2,
        activeUsers: 1,
        loadFailures: 0,
        lastUsedAt: "2026-12-26T11:00:00.000Z",
    });
    recordWidgetUsage({
        state,
        environment: "development",
        widgetType: "alpha",
        event: "load-failure",
        userId: "bob",
        nowIso: "2026-12-26T11:05:00.000Z",
        knownWidgetTypes,
    });
    const unknown = recordWidgetUsage({
        state,
        environment: "development",
        widgetType: "missing",
        event: "render",
        userId: "alice",
        nowIso: "2026-12-26T11:05:00.000Z",
        knownWidgetTypes,
    });
    assert.equal(unknown.status, 404);
});

test("lifecycle report joins usage, compositions, saved placements and blockers", () => {
    const state = stateWithUsage();
    recordWidgetUsage({
        state,
        environment: "development",
        widgetType: "alpha",
        event: "render",
        userId: "alice",
        nowIso: "2026-12-26T10:00:00.000Z",
        knownWidgetTypes: new Set(["alpha"]),
    });
    const report = buildWidgetLifecycleReport({
        state,
        environment: "development",
        generatedAt: "2026-12-26T12:00:00.000Z",
        ...context(),
    });
    assert.equal(report.summary.total, 1);
    assert.equal(report.summary.available, 1);
    assert.equal(report.summary.withUsage, 1);
    assert.equal(report.summary.savedPlacements, 1);
    const widget = report.widgets[0];
    assert.equal(widget.usage.renders, 1);
    assert.equal(widget.compositions.placementCount, 1);
    assert.equal(
        widget.compositions.workflows[0].publishedEnvironments[0],
        "development",
    );
    assert.equal(widget.saved.placements, 1);
    assert.ok(
        widget.retirementBlockers.some((blocker) =>
            blocker.includes("active release"),
        ),
    );
    assert.ok(
        widget.retirementBlockers.some((blocker) =>
            blocker.includes("composition placement"),
        ),
    );
    assert.ok(
        widget.retirementBlockers.some((blocker) =>
            blocker.includes("saved user placement"),
        ),
    );
});
