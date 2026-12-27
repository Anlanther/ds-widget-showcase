import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import * as widgetEnvironments from "./widget-environments.mjs";
import {
    assertWidgetEnvironmentReady,
    loadWidgetDeploymentLaunchGates,
} from "./widget-environments.mjs";

function fixtureRegistry(projectId, overrides = {}) {
    const record = {
        schemaVersion: 1,
        projectId,
        domainId: "core",
        maintainers: ["team-core"],
        reviewers: ["team-core"],
        supportedEnvironments: ["production"],
        releaseApprovers: { production: ["team-core"] },
        e2eSuites: [],
        supportRunbook: "configuration/docs/domain-ownership.md",
        ...overrides,
    };
    return new Map([[projectId, record]]);
}

function passingLaunchGates(approvedProjects) {
    return {
        schemaVersion: 1,
        productionOnboarding: {
            requiredGates: ["gate-a"],
            approvedProjects,
        },
        gates: [{ id: "gate-a" }],
        pilotEvidence: [
            {
                gate: "gate-a",
                status: "passed",
                suite: "tests/release/release-catalogue.spec.ts",
                command: "npm run test:release",
                recordedAt: "2026-12-26",
            },
        ],
    };
}

test("facade preserves public environment exports", () => {
    assert.deepEqual(widgetEnvironments.WIDGET_DEPLOY_ENVIRONMENTS, [
        "mock",
        "preview",
        "development",
        "production",
    ]);
    assert.equal(widgetEnvironments.MOCK_ENVIRONMENT, "mock");
    assert.equal(widgetEnvironments.MOCK_ORIGIN_ENV, "WIDGETS_MOCK_ORIGIN");
    assert.equal(
        widgetEnvironments.DEFAULT_MOCK_ORIGIN,
        "https://widgets.mock.invalid",
    );
    assert.equal(
        widgetEnvironments.MOCK_OUTPUT_ROOT,
        "dist/widgets-deploy/mock",
    );
    for (const name of [
        "resolveMockOrigin",
        "plannedWidgetAssetBaseUrl",
        "plannedWidgetRemoteEntry",
        "resolveWidgetEnvironment",
        "productionLaunchGateRequirements",
        "validateWidgetProjectsForEnvironment",
        "assertWidgetEnvironmentReady",
        "loadWidgetDeploymentLaunchGates",
        "deploymentRunMetadata",
    ]) {
        assert.equal(typeof widgetEnvironments[name], "function", name);
    }
});

test("mock environments are ready when the mock profile resolves", () => {
    const profile = assertWidgetEnvironmentReady({
        environment: "mock",
        projects: ["issuer-research", "unknown-project"],
        registry: new Map(),
        env: {},
        workspaceRoot: "/workspace",
    });
    assert.equal(profile.environment, "mock");
    assert.equal(profile.implemented, true);
    assert.equal(
        profile.mockOutputRoot,
        path.resolve("/workspace", "dist/widgets-deploy/mock"),
    );
});

test("unimplemented environments fail explicitly with the adapter error", () => {
    assert.throws(
        () =>
            assertWidgetEnvironmentReady({
                environment: "preview",
                projects: ["fixture-project"],
                registry: fixtureRegistry("fixture-project", {
                    supportedEnvironments: ["preview", "production"],
                }),
                launchGates: passingLaunchGates([]),
                env: {},
            }),
        /Widget deployment environment "preview" is not configured/,
    );
});

test("unimplemented environments combine adapter and validation errors", () => {
    assert.throws(
        () =>
            assertWidgetEnvironmentReady({
                environment: "development",
                projects: ["fixture-project"],
                registry: fixtureRegistry("fixture-project", {
                    supportedEnvironments: ["preview", "production"],
                }),
                launchGates: passingLaunchGates([]),
                env: {},
            }),
        (error) => {
            assert.match(error.message, /"development" is not configured/);
            assert.match(
                error.message,
                /does not support environment "development"/,
            );
            return true;
        },
    );
});

test("production readiness reports launch gate approvals before the adapter error", () => {
    assert.throws(
        () =>
            assertWidgetEnvironmentReady({
                environment: "production",
                projects: ["fixture-project"],
                registry: fixtureRegistry("fixture-project"),
                launchGates: passingLaunchGates([]),
                env: {},
            }),
        (error) => {
            assert.match(error.message, /"production" is not configured/);
            assert.match(
                error.message,
                /productionOnboarding\.approvedProjects/,
            );
            return true;
        },
    );
    assert.throws(
        () =>
            assertWidgetEnvironmentReady({
                environment: "production",
                projects: ["fixture-project"],
                registry: fixtureRegistry("fixture-project"),
                launchGates: passingLaunchGates(["fixture-project"]),
                env: {},
            }),
        /Widget deployment environment "production" is not configured/,
    );
});

test("loads launch gates configuration and wraps invalid file errors", () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), "widget-environments-"));
    try {
        assert.throws(
            () => loadWidgetDeploymentLaunchGates(root, new Map()),
            (error) => {
                assert.match(
                    error.message,
                    /^Launch gates configuration is invalid:/,
                );
                assert.match(
                    error.message,
                    /configuration\/launch-gates\.json is missing\./,
                );
                return true;
            },
        );
        fs.mkdirSync(path.join(root, "configuration"), { recursive: true });
        fs.writeFileSync(
            path.join(root, "configuration", "launch-gates.json"),
            "{not json",
        );
        assert.throws(
            () => loadWidgetDeploymentLaunchGates(root, new Map()),
            (error) => {
                assert.match(
                    error.message,
                    /^Launch gates configuration is invalid:/,
                );
                assert.match(
                    error.message,
                    /configuration\/launch-gates\.json is not valid JSON/,
                );
                return true;
            },
        );
    } finally {
        fs.rmSync(root, { recursive: true, force: true });
    }
});
