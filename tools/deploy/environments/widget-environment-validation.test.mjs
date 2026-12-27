import assert from "node:assert/strict";
import test from "node:test";
import {
    productionLaunchGateRequirements,
    validateWidgetProjectsForEnvironment,
} from "./widget-environment-validation.mjs";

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

test("unknown widget deployment environments are rejected with the available list", () => {
    assert.deepEqual(
        validateWidgetProjectsForEnvironment({
            environment: "staging",
            projects: ["fixture-project"],
            registry: new Map(),
        }),
        [
            'Unknown widget deployment environment "staging". Expected one of: mock, preview, development, production.',
        ],
    );
});

test("non-mock environments check project supportedEnvironments and registration", () => {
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
    assert.deepEqual(
        validateWidgetProjectsForEnvironment({
            environment: "preview",
            projects: ["zeta", "alpha", { projectId: "zeta" }],
            registry: new Map(),
            launchGates: passingLaunchGates([]),
        }),
        [
            'Project "alpha" is not registered in configuration/projects.',
            'Project "zeta" is not registered in configuration/projects.',
        ],
    );
    const missingSupport = fixtureRegistry("fixture-project", {
        supportedEnvironments: undefined,
    });
    assert.deepEqual(
        validateWidgetProjectsForEnvironment({
            environment: "preview",
            projects: ["fixture-project"],
            registry: missingSupport,
            launchGates: passingLaunchGates([]),
        }),
        [
            'Project "fixture-project" does not support environment "preview" (supportedEnvironments: none).',
        ],
    );
});

test("production launch gate requirements normalize declarations and passed evidence", () => {
    assert.deepEqual(productionLaunchGateRequirements(undefined), {
        requiredGates: [],
        approvedProjects: [],
        passedGates: [],
    });
    assert.deepEqual(
        productionLaunchGateRequirements({
            productionOnboarding: {
                requiredGates: ["gate-b", "", 7, "gate-a"],
                approvedProjects: ["", "project-a", null],
            },
            pilotEvidence: [
                { gate: "gate-b", status: "passed" },
                { gate: "gate-a", status: "passed" },
                { gate: "gate-c", status: "failed" },
                { gate: 5, status: "passed" },
                { status: "passed" },
                null,
            ],
        }),
        {
            requiredGates: ["gate-b", "gate-a"],
            approvedProjects: ["project-a"],
            passedGates: ["gate-a", "gate-b"],
        },
    );
    assert.deepEqual(
        productionLaunchGateRequirements({
            productionOnboarding: {
                requiredGates: "gate-a",
                approvedProjects: "project-a",
            },
            pilotEvidence: "invalid",
        }),
        { requiredGates: [], approvedProjects: [], passedGates: [] },
    );
});

test("production checks project approvals, approvers and passed launch gates", () => {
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
});

test("production validation reports missing launch gates, empty onboarding gates and unknown projects", () => {
    const registry = fixtureRegistry("fixture-project");
    assert.deepEqual(
        validateWidgetProjectsForEnvironment({
            environment: "production",
            projects: [{ projectId: "fixture-project" }],
            registry,
            launchGates: null,
        }),
        [
            "configuration/launch-gates.json is required for production deployment checks.",
        ],
    );
    assert.deepEqual(
        validateWidgetProjectsForEnvironment({
            environment: "production",
            projects: ["fixture-project"],
            registry,
            launchGates: {
                productionOnboarding: {
                    requiredGates: [],
                    approvedProjects: ["fixture-project"],
                },
                pilotEvidence: [],
            },
        }),
        [
            "configuration/launch-gates.json productionOnboarding.requiredGates must list required launch gates.",
        ],
    );
    assert.deepEqual(
        validateWidgetProjectsForEnvironment({
            environment: "production",
            projects: ["ghost"],
            registry: new Map(),
            launchGates: null,
        }),
        [
            'Project "ghost" is not registered in configuration/projects.',
            "configuration/launch-gates.json is required for production deployment checks.",
        ],
    );
});
