import assert from "node:assert/strict";
import test from "node:test";
import {
    assertWidgetEnvironmentReady,
    DEFAULT_MOCK_ORIGIN,
    deploymentRunMetadata,
    resolveMockOrigin,
    resolveWidgetEnvironment,
    validateWidgetProjectsForEnvironment,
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

test("mock environment profile uses the non-routable mock origin and supports override", () => {
    const profile = resolveWidgetEnvironment({
        environment: "mock",
        env: {},
    });
    assert.equal(profile.environment, "mock");
    assert.equal(profile.publisher, "mock");
    assert.equal(profile.implemented, true);
    assert.equal(profile.origin, DEFAULT_MOCK_ORIGIN);
    assert.equal(
        profile.plannedRemoteEntry({
            projectId: "issuer-research",
            widgetType: "credit-ratings",
            version: "1.0.0",
        }),
        "https://widgets.mock.invalid/widgets/mock/issuer-research/credit-ratings/1.0.0/remoteEntry.js",
    );
    assert.equal(
        resolveMockOrigin({ WIDGETS_MOCK_ORIGIN: "https://mock.example.test/" }),
        "https://mock.example.test",
    );
    assert.throws(
        () => resolveMockOrigin({ WIDGETS_MOCK_ORIGIN: "not-an-origin" }),
        /WIDGETS_MOCK_ORIGIN must be an origin/,
    );
});

test("mock environment allows any selected widget project", () => {
    assert.deepEqual(
        validateWidgetProjectsForEnvironment({
            environment: "mock",
            projects: ["issuer-research", "unknown-project"],
            registry: new Map(),
        }),
        [],
    );
});

test("future non-mock environments check project supportedEnvironments and fail explicitly", () => {
    const registry = fixtureRegistry("fixture-project", {
        supportedEnvironments: ["preview", "production"],
    });
    assert.deepEqual(
        validateWidgetProjectsForEnvironment({
            environment: "preview",
            projects: ["fixture-project"],
            registry,
            launchGates: passingLaunchGates([]),
        }),
        [],
    );
    assert.deepEqual(
        validateWidgetProjectsForEnvironment({
            environment: "development",
            projects: ["fixture-project"],
            registry,
            launchGates: passingLaunchGates([]),
        }),
        [
            'Project "fixture-project" does not support environment "development" (supportedEnvironments: preview, production).',
        ],
    );
    assert.throws(
        () =>
            assertWidgetEnvironmentReady({
                environment: "preview",
                projects: ["fixture-project"],
                registry,
                launchGates: passingLaunchGates([]),
                env: {},
            }),
        /Widget deployment environment "preview" is not configured/,
    );
    assert.throws(
        () =>
            assertWidgetEnvironmentReady({
                environment: "development",
                projects: ["fixture-project"],
                registry,
                launchGates: passingLaunchGates([]),
                env: {},
            }),
        (error) => {
            assert.match(error.message, /"development" is not configured/);
            assert.match(error.message, /does not support environment "development"/);
            return true;
        },
    );
});

test("production checks project approvals, approvers and passed launch gates before the adapter error", () => {
    const registry = fixtureRegistry("fixture-project");
    assert.deepEqual(
        validateWidgetProjectsForEnvironment({
            environment: "production",
            projects: ["fixture-project"],
            registry,
            launchGates: passingLaunchGates(["fixture-project"]),
        }),
        [],
    );

    const unapproved = validateWidgetProjectsForEnvironment({
        environment: "production",
        projects: ["fixture-project"],
        registry,
        launchGates: passingLaunchGates([]),
    });
    assert.ok(
        unapproved.some((error) =>
            error.includes(
                'not listed in configuration/launch-gates.json productionOnboarding.approvedProjects',
            ),
        ),
        JSON.stringify(unapproved),
    );

    const failedGates = passingLaunchGates(["fixture-project"]);
    failedGates.pilotEvidence[0].status = "failed";
    const gateErrors = validateWidgetProjectsForEnvironment({
        environment: "production",
        projects: ["fixture-project"],
        registry,
        launchGates: failedGates,
    });
    assert.ok(
        gateErrors.some((error) =>
            error.includes(
                'Required launch gate "gate-a" has no passed pilotEvidence entry',
            ),
        ),
        JSON.stringify(gateErrors),
    );

    const noApprovers = fixtureRegistry("fixture-project", {
        releaseApprovers: { production: [] },
    });
    const approverErrors = validateWidgetProjectsForEnvironment({
        environment: "production",
        projects: ["fixture-project"],
        registry: noApprovers,
        launchGates: passingLaunchGates(["fixture-project"]),
    });
    assert.ok(
        approverErrors.some((error) =>
            error.includes("requires releaseApprovers.production entries"),
        ),
        JSON.stringify(approverErrors),
    );

    assert.throws(
        () =>
            assertWidgetEnvironmentReady({
                environment: "production",
                projects: ["fixture-project"],
                registry,
                launchGates: passingLaunchGates([]),
                env: {},
            }),
        (error) => {
            assert.match(error.message, /"production" is not configured/);
            assert.match(error.message, /productionOnboarding\.approvedProjects/);
            return true;
        },
    );
    assert.throws(
        () =>
            assertWidgetEnvironmentReady({
                environment: "production",
                projects: ["fixture-project"],
                registry,
                launchGates: passingLaunchGates(["fixture-project"]),
                env: {},
            }),
        /Widget deployment environment "production" is not configured/,
    );
});

test("deployment run metadata captures GitHub Actions context", () => {
    const metadata = deploymentRunMetadata({
        GITHUB_REPOSITORY: "owner/repository",
        GITHUB_WORKFLOW: "Manual - Deploy Widgets",
        GITHUB_RUN_ID: "99",
        GITHUB_RUN_NUMBER: "7",
        GITHUB_RUN_ATTEMPT: "2",
        GITHUB_ACTOR: "octocat",
        GITHUB_REF: "refs/heads/main",
        GITHUB_SHA: "abcdef1234567",
        GITHUB_SERVER_URL: "https://github.com",
    });
    assert.equal(metadata.repository, "owner/repository");
    assert.equal(metadata.runId, "99");
    assert.equal(metadata.runNumber, "7");
    assert.equal(
        metadata.runUrl,
        "https://github.com/owner/repository/actions/runs/99",
    );
    assert.equal(deploymentRunMetadata({}).runUrl, null);
});
