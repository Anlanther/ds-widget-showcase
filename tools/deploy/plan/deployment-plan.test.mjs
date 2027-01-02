import assert from "node:assert/strict";
import test from "node:test";
import { buildWidgetDeploymentPlan } from "./deployment-plan.mjs";

const ALL_CORE_WIDGETS = [
    "ai-chat-demo",
    "chart-demo",
    "config-chart",
    "config-grid",
    "core-doc-viewer",
    "core-filter",
    "grid-demo",
    "message-logger",
    "receive-message",
    "send-message",
    "showcase-console",
];
const ALL_CORE_NX_PROJECTS = [
    "widgets-ai-chat-demo",
    "widgets-chart-demo",
    "widgets-config-chart",
    "widgets-config-grid",
    "widgets-core-doc-viewer",
    "widgets-core-filter",
    "widgets-grid-demo",
    "widgets-message-logger",
    "widgets-receive-message",
    "widgets-send-message",
    "widgets-showcase-console",
];

test("builds a mock deployment plan grouped by owning project", () => {
    const plan = buildWidgetDeploymentPlan({
        environment: "mock",
        selection: { domain: "core" },
        version: "1.4.0",
        reason: "Smoke deployment",
        env: {},
        buildCommit: "abcdef1234567",
        generatedAt: "2026-12-27T00:00:00.000Z",
    });
    assert.equal(plan.schemaVersion, 1);
    assert.equal(plan.environment, "mock");
    assert.equal(plan.publisher, "mock");
    assert.equal(plan.implemented, true);
    assert.equal(plan.origin, "https://widgets.mock.invalid");
    assert.equal(plan.version, "1.4.0");
    assert.equal(plan.reason, "Smoke deployment");
    assert.equal(plan.generatedAt, "2026-12-27T00:00:00.000Z");
    assert.equal(plan.buildCommit, "abcdef1234567");
    assert.deepEqual(plan.selected.domains, ["core"]);
    assert.deepEqual(plan.selected.projects, ["showcase-examples"]);
    assert.deepEqual(plan.selected.widgets, ALL_CORE_WIDGETS);
    assert.deepEqual(plan.selected.nxProjects, ALL_CORE_NX_PROJECTS);
    assert.equal(plan.projects.length, 1);
    const project = plan.projects[0];
    assert.equal(project.projectId, "showcase-examples");
    assert.equal(project.releaseId, "showcase-examples-1.4.0");
    assert.deepEqual(project.requiredIntegrationSuites, [
        "tests/shell/workbench-layout.spec.ts",
        "tests/shell/admin-tabs.spec.ts",
        "tests/interop/interop.spec.ts",
        "tests/widgets/widget-state.spec.ts",
    ]);
    assert.equal(project.destination.origin, "https://widgets.mock.invalid");
    assert.equal(
        project.destination.outputDirectory,
        "dist/widgets-deploy/mock/showcase-examples",
    );
    for (const widget of project.widgets) {
        assert.equal(widget.version, "1.4.0");
        assert.equal(widget.proposedReleaseId, "showcase-examples-1.4.0");
        assert.ok(
            widget.plannedAssetBaseUrl.includes(
                `/widgets/mock/showcase-examples/${widget.widgetType}/1.4.0/`,
            ),
        );
        assert.equal(
            widget.plannedRemoteEntry,
            `${widget.plannedAssetBaseUrl}remoteEntry.js`,
        );
    }
});

test("builds a plan for the core dashboard app selection", () => {
    const plan = buildWidgetDeploymentPlan({
        environment: "mock",
        selection: { app: "core-dashboard" },
        version: "1.4.0",
        env: {},
        buildCommit: "abcdef1234567",
        generatedAt: "2026-12-27T00:00:00.000Z",
    });
    assert.deepEqual(plan.selected.apps, ["core-dashboard"]);
    assert.deepEqual(
        plan.projects.map((project) => project.projectId),
        ["showcase-examples"],
    );
    assert.deepEqual(plan.selected.domains, ["core"]);
    assert.deepEqual(plan.selected.widgets, ALL_CORE_WIDGETS);
});

test("non-mock environments fail before building", () => {
    for (const environment of ["preview", "development", "production"]) {
        assert.throws(
            () =>
                buildWidgetDeploymentPlan({
                    environment,
                    selection: { project: "showcase-examples" },
                    version: "1.0.0",
                    env: {},
                }),
            new RegExp(
                `Widget deployment environment "${environment}" is not supported\\. Only the "mock" environment is implemented\\.`,
            ),
        );
    }
});
