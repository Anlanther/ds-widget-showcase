import assert from "node:assert/strict";
import test from "node:test";
import {
    buildWidgetDeploymentPlan,
    deploymentPlanOutputs,
    formatDeploymentPlanSummary,
    parseArguments,
    resolveDeploymentVersion,
} from "./resolve-widget-deployment.mjs";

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
        "tests/compositions/research-workspace.spec.ts",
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

test("builds a cross-domain plan for the research-workspace app", () => {
    const plan = buildWidgetDeploymentPlan({
        environment: "mock",
        selection: { app: "research-workspace" },
        version: "1.4.0",
        env: {},
        buildCommit: "abcdef1234567",
        generatedAt: "2026-12-27T00:00:00.000Z",
    });
    assert.deepEqual(plan.selected.apps, ["research-workspace"]);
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

test("defaults the mock version from GITHUB_RUN_NUMBER and rejects invalid explicit versions", () => {
    assert.equal(
        resolveDeploymentVersion({
            environment: "mock",
            version: "",
            env: { GITHUB_RUN_NUMBER: "42" },
        }),
        "0.0.0-mock.42",
    );
    assert.equal(
        resolveDeploymentVersion({ environment: "mock", version: "", env: {} }),
        "0.0.0-mock.0",
    );
    assert.equal(
        resolveDeploymentVersion({
            environment: "mock",
            version: "1.2.3-rc.1",
            env: {},
        }),
        "1.2.3-rc.1",
    );
    assert.throws(
        () =>
            resolveDeploymentVersion({
                environment: "mock",
                version: "not-a-version",
                env: {},
            }),
        /must be a semantic version/,
    );
});

test("non-mock environments fail before building with launch gate and approval context", () => {
    for (const environment of ["preview", "development"]) {
        assert.throws(
            () =>
                buildWidgetDeploymentPlan({
                    environment,
                    selection: { project: "order-execution" },
                    version: "1.0.0",
                    env: {},
                }),
            (error) => {
                assert.match(
                    error.message,
                    new RegExp(
                        `Widget deployment environment "${environment}" is not configured`,
                    ),
                );
                return true;
            },
        );
    }
    assert.throws(
        () =>
            buildWidgetDeploymentPlan({
                environment: "production",
                selection: { project: "order-execution" },
                version: "1.0.0",
                env: {},
            }),
        (error) => {
            assert.match(error.message, /"production" is not configured/);
            assert.match(
                error.message,
                /productionOnboarding\.approvedProjects/,
            );
            assert.match(
                error.message,
                /does not support environment "production"/,
            );
            return true;
        },
    );
});

test("workflow-only app selection excludes the owning workflow project", () => {
    const plan = buildWidgetDeploymentPlan({
        environment: "mock",
        selection: { app: "research-task-routing" },
        version: "1.0.0",
        env: {},
        buildCommit: "abcdef1234567",
        generatedAt: "2026-12-27T00:00:00.000Z",
    });
    assert.deepEqual(
        plan.projects.map((project) => project.projectId),
        ["issuer-research", "portfolio-exposure", "showcase-examples"],
    );
    assert.ok(!plan.selected.projects.includes("research-task-routing"));
});

test("plan outputs and summary include matrix, selection and destinations", () => {
    const plan = buildWidgetDeploymentPlan({
        environment: "mock",
        selection: { domain: "investment-research" },
        version: "1.4.0",
        reason: "Summary check",
        env: {},
        buildCommit: "abcdef1234567",
        generatedAt: "2026-12-27T00:00:00.000Z",
    });
    const outputs = deploymentPlanOutputs(plan);
    assert.equal(outputs.selected, "true");
    assert.equal(outputs.project_count, "1");
    assert.equal(outputs.widget_count, "2");
    assert.equal(outputs.environment, "mock");
    assert.equal(outputs.version, "1.4.0");
    const matrix = JSON.parse(outputs.matrix);
    assert.deepEqual(matrix.include, [
        {
            projectId: "issuer-research",
            domainId: "investment-research",
            releaseId: "issuer-research-1.4.0",
            nxProjects: "widgets-credit-ratings,widgets-security-search",
        },
    ]);

    const summary = formatDeploymentPlanSummary(plan);
    assert.match(summary, /Selected domains: investment-research/);
    assert.match(summary, /Selected projects: issuer-research/);
    assert.match(summary, /Selected widget groups: issuer-research/);
    assert.match(summary, /Selected widgets: credit-ratings, security-search/);
    assert.match(
        summary,
        /Selected Nx projects: widgets-credit-ratings, widgets-security-search/,
    );
    assert.match(summary, /Selected versions: 1.4.0/);
    assert.match(summary, /https:\/\/widgets\.mock\.invalid\/widgets\/mock\//);
    assert.match(summary, /dist\/widgets-deploy\/mock\/issuer-research\//);
    assert.match(
        summary,
        /https:\/\/widgets\.mock\.invalid\/widgets\/mock\/issuer-research\/credit-ratings\/1\.4\.0\/remoteEntry\.js/,
    );
});

test("parses workflow inputs from environment variables and CLI flags", () => {
    const fromEnv = parseArguments([], {
        WIDGET_DEPLOY_ENVIRONMENT: "mock",
        WIDGET_DEPLOY_DOMAIN: "investment-research",
        WIDGET_DEPLOY_PROJECT: "",
        WIDGET_DEPLOY_APP: "research-workspace",
        WIDGET_DEPLOY_WIDGET_GROUP: "issuer-research",
        WIDGET_DEPLOY_WIDGET: "credit-ratings",
        WIDGET_DEPLOY_VERSION: "1.0.0",
        WIDGET_DEPLOY_REASON: "Env reason",
    });
    assert.equal(fromEnv.environment, "mock");
    assert.deepEqual(fromEnv.selection, {
        domain: "investment-research",
        project: "",
        app: "research-workspace",
        widgetGroup: "issuer-research",
        widget: "credit-ratings",
    });
    assert.equal(fromEnv.version, "1.0.0");
    assert.equal(fromEnv.reason, "Env reason");

    const fromCli = parseArguments(
        [
            "--environment",
            "mock",
            "--domain=investment-research",
            "--project",
            "order-execution",
            "--plan",
            "deployment-plan.json",
            "--github-output",
            "--github-summary",
            "--json",
        ],
        { WIDGET_DEPLOY_DOMAIN: "ignored", WIDGET_DEPLOY_PROJECT: "ignored" },
    );
    assert.equal(fromCli.environment, "mock");
    assert.equal(fromCli.selection.domain, "investment-research");
    assert.equal(fromCli.selection.project, "order-execution");
    assert.equal(fromCli.plan, "deployment-plan.json");
    assert.equal(fromCli.githubOutput, true);
    assert.equal(fromCli.githubSummary, true);
    assert.equal(fromCli.json, true);
});
