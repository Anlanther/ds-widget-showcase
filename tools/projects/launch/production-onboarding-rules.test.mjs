import assert from "node:assert/strict";
import test from "node:test";
import {
    validateApprovedProjects,
    validateProductionOnboarding,
    validateProductionSupport,
} from "./production-onboarding-rules.mjs";

function projectRecord(projectId, overrides = {}) {
    return {
        projectId,
        supportedEnvironments: ["preview", "development"],
        releaseApprovers: {
            preview: ["team-core"],
            development: ["team-core"],
        },
        ...overrides,
    };
}

test("validates production onboarding lists", () => {
    assert.deepEqual(
        validateProductionOnboarding({
            requiredGates: ["smoke"],
            approvedProjects: ["issuer-research"],
        }),
        {
            requiredGates: ["smoke"],
            approvedProjects: ["issuer-research"],
            errors: [],
        },
    );
    assert.deepEqual(validateProductionOnboarding(undefined), {
        requiredGates: [],
        approvedProjects: [],
        errors: ["productionOnboarding must be an object."],
    });
    assert.deepEqual(
        validateProductionOnboarding({
            requiredGates: ["smoke", "smoke"],
            approvedProjects: ["p", "p"],
        }),
        {
            requiredGates: [],
            approvedProjects: [],
            errors: [
                "productionOnboarding.requiredGates must not contain duplicates.",
                "productionOnboarding.approvedProjects must not contain duplicates.",
            ],
        },
    );
});

test("requires passed gates and production readiness for approved projects", () => {
    const registry = new Map([
        ["issuer-research", projectRecord("issuer-research")],
        [
            "portfolio-exposure",
            projectRecord("portfolio-exposure", {
                supportedEnvironments: ["preview", "production"],
                releaseApprovers: {
                    preview: ["team-investment-research"],
                    production: ["team-investment-research"],
                },
            }),
        ],
    ]);
    assert.deepEqual(
        validateApprovedProjects(["issuer-research", "missing-project"], {
            requiredGates: ["smoke", "rollback"],
            passedGates: new Set(["smoke"]),
            registry,
        }),
        [
            'productionOnboarding.approvedProjects cannot be used while required gate "rollback" has no passed evidence.',
            'productionOnboarding.approvedProjects entry "issuer-research" must declare production in supportedEnvironments.',
            'productionOnboarding.approvedProjects entry "issuer-research" requires explicit production release approvers.',
            'productionOnboarding.approvedProjects entry "missing-project" is not registered.',
        ],
    );
    assert.deepEqual(
        validateApprovedProjects([], {
            requiredGates: ["rollback"],
            passedGates: new Set(),
            registry,
        }),
        [],
    );
});

test("flags unapproved projects that declare production support", () => {
    const registry = new Map([
        [
            "portfolio-exposure",
            projectRecord("portfolio-exposure", {
                supportedEnvironments: ["preview", "production"],
            }),
        ],
        ["issuer-research", projectRecord("issuer-research")],
    ]);
    assert.deepEqual(
        validateProductionSupport(registry, ["portfolio-exposure"]),
        [],
    );
    assert.deepEqual(validateProductionSupport(registry, []), [
        'project "portfolio-exposure" declares production support but is not approved in configuration/launch-gates.json productionOnboarding.approvedProjects.',
    ]);
    assert.deepEqual(validateProductionSupport(undefined, []), []);
});
