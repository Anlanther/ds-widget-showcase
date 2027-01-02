import assert from "node:assert/strict";
import test from "node:test";
import {
    deploymentPlanOutputs,
    formatDeploymentPlanSummary,
} from "./deployment-plan-output.mjs";
import { buildWidgetDeploymentPlan } from "./deployment-plan.mjs";

test("plan outputs and summary include matrix, selection and destinations", () => {
    const plan = buildWidgetDeploymentPlan({
        environment: "mock",
        selection: { domain: "core" },
        version: "1.4.0",
        reason: "Summary check",
        env: {},
        buildCommit: "abcdef1234567",
        generatedAt: "2026-12-27T00:00:00.000Z",
    });
    const outputs = deploymentPlanOutputs(plan);
    assert.equal(outputs.selected, "true");
    assert.equal(outputs.project_count, "1");
    assert.equal(outputs.widget_count, "11");
    assert.equal(outputs.environment, "mock");
    assert.equal(outputs.version, "1.4.0");
    const matrix = JSON.parse(outputs.matrix);
    assert.deepEqual(matrix.include, [
        {
            projectId: "showcase-examples",
            domainId: "core",
            releaseId: "showcase-examples-1.4.0",
            nxProjects:
                "widgets-ai-chat-demo,widgets-chart-demo,widgets-config-chart,widgets-config-grid,widgets-core-doc-viewer,widgets-core-filter,widgets-grid-demo,widgets-message-logger,widgets-receive-message,widgets-send-message,widgets-showcase-console",
        },
    ]);

    const summary = formatDeploymentPlanSummary(plan);
    assert.match(summary, /Selected domains: core/);
    assert.match(summary, /Selected projects: showcase-examples/);
    assert.match(
        summary,
        /Selected widget groups: collaboration, data-discovery, data-display, diagnostics, messaging/,
    );
    assert.match(
        summary,
        /Selected widgets: ai-chat-demo, chart-demo, config-chart, config-grid, core-doc-viewer, core-filter, grid-demo, message-logger, receive-message, send-message, showcase-console/,
    );
    assert.match(
        summary,
        /Selected Nx projects: widgets-ai-chat-demo, widgets-chart-demo, widgets-config-chart, widgets-config-grid, widgets-core-doc-viewer, widgets-core-filter, widgets-grid-demo, widgets-message-logger, widgets-receive-message, widgets-send-message, widgets-showcase-console/,
    );
    assert.match(summary, /Selected versions: 1.4.0/);
    assert.match(summary, /https:\/\/widgets\.mock\.invalid\/widgets\/mock\//);
    assert.match(summary, /dist\/widgets-deploy\/mock\/showcase-examples\//);
    assert.match(
        summary,
        /https:\/\/widgets\.mock\.invalid\/widgets\/mock\/showcase-examples\/chart-demo\/1\.4\.0\/remoteEntry\.js/,
    );
});

test("reports empty plan outputs and escaped summaries", () => {
    const emptyOutputs = deploymentPlanOutputs({
        environment: "mock",
        version: "1.0.0",
        projects: [],
    });
    assert.deepEqual(emptyOutputs, {
        selected: "false",
        project_count: "0",
        widget_count: "0",
        environment: "mock",
        version: "1.0.0",
        matrix: JSON.stringify({ include: [] }),
    });

    const summary = formatDeploymentPlanSummary({
        environment: "mock",
        publisher: "mock",
        version: "1.0.0",
        reason: "",
        buildCommit: "abcdef1",
        selection: { app: ["all"] },
        selected: {
            domains: [],
            projects: [],
            apps: [],
            widgetGroups: [],
            widgets: [],
            nxProjects: [],
            versions: [],
        },
        projects: [
            {
                projectId: "p|1",
                domainId: "d",
                releaseId: "r",
                requiredIntegrationSuites: [],
                destination: {
                    origin: "https://example.invalid",
                    assetPathPrefix: "/widgets/mock/",
                    outputDirectory: "dist/out",
                },
                widgets: [
                    {
                        widgetType: "w|x",
                        nxProjectName: "nx",
                        version: "1.0.0",
                        proposedReleaseId: "r",
                        plannedRemoteEntry: "https://example.invalid/r.js",
                    },
                ],
            },
        ],
    });
    assert.match(summary, /- Selected apps: all \(unconstrained\)/);
    assert.match(summary, /- Reason: \(none\)/);
    assert.match(summary, /\| p\\\|1 \|/);
    assert.match(summary, /\| w\\\|x \|/);
});
