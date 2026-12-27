import assert from "node:assert/strict";
import test from "node:test";
import { buildWidgetLifecycleReport } from "./widget-lifecycle-report.mjs";
import { recordWidgetUsage } from "./widget-usage-state.mjs";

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

test("lifecycle report handles missing records, releases and active blockers", () => {
    const contextWithLifecycle = context();
    const emptyState = {};
    const report = buildWidgetLifecycleReport({
        state: emptyState,
        environment: "development",
        generatedAt: "2026-12-26T12:00:00.000Z",
        ...contextWithLifecycle,
    });
    assert.equal(report.summary.total, 1);
    assert.equal(report.summary.unreleased, 1);
    assert.equal(report.summary.available, 0);
    assert.equal(report.widgets[0].release, null);
    assert.deepEqual(report.widgets[0].usage, {
        renders: 0,
        activeUsers: 0,
        loadFailures: 0,
        lastUsedAt: null,
    });
    assert.deepEqual(report.widgets[0].compositions, {
        placementCount: 0,
        workflows: [],
    });
    assert.deepEqual(report.widgets[0].retirementBlockers, []);
    assert.deepEqual(report.groups, {
        core: [
            {
                id: "examples",
                name: "Examples",
                description: "Example widgets.",
            },
        ],
    });

    const noLifecycle = buildWidgetLifecycleReport({
        state: emptyState,
        environment: "development",
        generatedAt: "2026-12-26T12:00:00.000Z",
        ...contextWithLifecycle,
        lifecycleRegistry: new Map([
            ["other", { lifecycle: { status: "active" } }],
        ]),
    });
    assert.equal(noLifecycle.summary.total, 0);
    assert.deepEqual(noLifecycle.widgets, []);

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
    state.catalogues.snapshots.development.entries[0].disabled = true;
    state.catalogues.snapshots.development.entries[0].disabledReason =
        "Maintenance";
    const lifecycleRegistry = new Map([
        ...contextWithLifecycle.lifecycleRegistry,
    ]);
    lifecycleRegistry.set("alpha", {
        schemaVersion: 1,
        widgetType: "alpha",
        lifecycle: { status: "active" },
    });
    const blocked = buildWidgetLifecycleReport({
        state,
        environment: "development",
        generatedAt: "2026-12-26T12:00:00.000Z",
        ...contextWithLifecycle,
        lifecycleRegistry,
    });
    const widget = blocked.widgets[0];
    assert.deepEqual(widget.release, {
        releaseId: "release-1",
        version: "1.0.0",
        available: false,
        disabled: true,
        disabledReason: "Maintenance",
    });
    assert.equal(blocked.summary.available, 0);
    assert.equal(blocked.summary.active, 1);
    assert.equal(blocked.summary.deprecated, 0);
    assert.ok(
        widget.retirementBlockers.includes(
            "Lifecycle status is still active or experimental.",
        ),
    );
    assert.ok(
        widget.retirementBlockers.includes(
            "An active release is still published in the selected environment (1.0.0).",
        ),
    );
    assert.ok(
        widget.retirementBlockers.includes(
            "1 composition placement still reference the widget.",
        ),
    );
    assert.ok(
        widget.retirementBlockers.includes(
            "1 saved user placement still use the widget.",
        ),
    );
    assert.ok(
        widget.retirementBlockers.includes(
            "1 active user recorded in the selected environment.",
        ),
    );
});
