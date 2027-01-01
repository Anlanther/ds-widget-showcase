import assert from "node:assert/strict";
import test from "node:test";
import { buildWidgetDeploymentPlan } from "./deployment-plan.mjs";

test("builds a mock deployment plan grouped by owning project", () => {
    const plan = buildWidgetDeploymentPlan({
        environment: "mock",
        selection: { domain: "investment-research" },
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
    assert.deepEqual(plan.selected.domains, ["investment-research"]);
    assert.deepEqual(plan.selected.projects, ["issuer-research"]);
    assert.deepEqual(plan.selected.widgets, [
        "credit-ratings",
        "security-search",
    ]);
    assert.deepEqual(plan.selected.nxProjects, [
        "widgets-credit-ratings",
        "widgets-security-search",
    ]);
    assert.equal(plan.projects.length, 1);
    const project = plan.projects[0];
    assert.equal(project.projectId, "issuer-research");
    assert.equal(project.releaseId, "issuer-research-1.4.0");
    assert.deepEqual(project.requiredIntegrationSuites, [
        "tests/interop/interop.spec.ts",
    ]);
    assert.equal(project.destination.origin, "https://widgets.mock.invalid");
    assert.equal(
        project.destination.outputDirectory,
        "dist/widgets-deploy/mock/issuer-research",
    );
    for (const widget of project.widgets) {
        assert.equal(widget.version, "1.4.0");
        assert.equal(widget.proposedReleaseId, "issuer-research-1.4.0");
        assert.ok(
            widget.plannedAssetBaseUrl.includes(
                `/widgets/mock/issuer-research/${widget.widgetType}/1.4.0/`,
            ),
        );
        assert.equal(
            widget.plannedRemoteEntry,
            `${widget.plannedAssetBaseUrl}remoteEntry.js`,
        );
    }
});

test("builds a cross-domain plan for selected projects", () => {
    const plan = buildWidgetDeploymentPlan({
        environment: "mock",
        selection: { projects: ["issuer-research", "portfolio-exposure"] },
        version: "1.4.0",
        env: {},
        buildCommit: "abcdef1234567",
        generatedAt: "2026-12-27T00:00:00.000Z",
    });
    assert.deepEqual(plan.selected.apps, []);
    assert.deepEqual(
        plan.projects.map((project) => project.projectId),
        ["issuer-research", "portfolio-exposure"],
    );
    assert.deepEqual(plan.selected.domains, [
        "investment-research",
        "portfolio-management",
    ]);
    assert.deepEqual(plan.selected.widgets, [
        "credit-ratings",
        "portfolio-exposure",
        "security-search",
    ]);
});

test("non-mock environments fail before building", () => {
    for (const environment of ["preview", "development", "production"]) {
        assert.throws(
            () =>
                buildWidgetDeploymentPlan({
                    environment,
                    selection: { project: "order-execution" },
                    version: "1.0.0",
                    env: {},
                }),
            new RegExp(
                `Widget deployment environment "${environment}" is not supported\\. Only the "mock" environment is implemented\\.`,
            ),
        );
    }
});
