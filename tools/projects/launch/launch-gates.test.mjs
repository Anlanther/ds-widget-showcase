import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { readLaunchGates, validateLaunchGatesRecord } from "./launch-gates.mjs";

function writeFile(root, relativePath, content = "{}") {
    const filePath = path.join(root, relativePath);
    mkdirSync(path.dirname(filePath), { recursive: true });
    writeFileSync(filePath, content);
}

function withWorkspace(callback) {
    const root = mkdtempSync(path.join(os.tmpdir(), "launch-gates-"));
    try {
        writeFile(
            root,
            "tests/release/release-catalogue.spec.ts",
            "// suite\n",
        );
        writeFile(
            root,
            "configuration/apps/research-workspace/composition.json",
            JSON.stringify({ workflowId: "research-workspace" }),
        );
        writeFile(
            root,
            "configuration/releases/issuer-research/issuer-research-1.3.0.json",
        );
        writeFile(
            root,
            "configuration/releases/issuer-research/issuer-research-1.2.0.json",
        );
        writeFile(
            root,
            "configuration/releases/portfolio-exposure/portfolio-exposure-1.1.0.json",
        );
        callback(root);
    } finally {
        rmSync(root, { recursive: true, force: true });
    }
}

function projectRecord(
    projectId,
    {
        supportedEnvironments = ["preview", "development"],
        releaseApprovers = {
            preview: ["team-core"],
            development: ["team-core"],
        },
    } = {},
) {
    return {
        projectId,
        supportedEnvironments,
        releaseApprovers,
    };
}

function baseRecord() {
    return {
        schemaVersion: 1,
        productionOnboarding: {
            requiredGates: [
                "hosted-cross-domain-smoke",
                "project-scoped-rollback",
            ],
            approvedProjects: [],
        },
        gates: [
            {
                id: "hosted-cross-domain-smoke",
                description: "Hosted smoke test.",
                suite: "tests/release/release-catalogue.spec.ts",
                command: "npm run test:release",
            },
            {
                id: "project-scoped-rollback",
                description: "Project-scoped rollback.",
                suite: "tests/release/release-catalogue.spec.ts",
                command: "npm run test:release",
            },
        ],
        pilotEvidence: [
            {
                gate: "hosted-cross-domain-smoke",
                status: "passed",
                workflowId: "research-workspace",
                projectIds: ["issuer-research", "portfolio-exposure"],
                suite: "tests/release/release-catalogue.spec.ts",
                command: "npm run test:release",
                recordedAt: "2026-12-26",
            },
            {
                gate: "project-scoped-rollback",
                status: "passed",
                projectId: "issuer-research",
                fromReleaseId: "issuer-research-1.3.0",
                toReleaseId: "issuer-research-1.2.0",
                unaffectedProjectId: "portfolio-exposure",
                unaffectedReleaseId: "portfolio-exposure-1.1.0",
                suite: "tests/release/release-catalogue.spec.ts",
                command: "npm run test:release",
                recordedAt: "2026-12-26",
            },
        ],
    };
}

test("validates passed launch gates and references to evidence and release records", () => {
    withWorkspace((root) => {
        const registry = new Map([
            ["issuer-research", projectRecord("issuer-research")],
            ["portfolio-exposure", projectRecord("portfolio-exposure")],
        ]);
        assert.deepEqual(
            validateLaunchGatesRecord(baseRecord(), {
                workspaceRoot: root,
                registry,
            }),
            [],
        );
    });
});

test("rejects missing passed evidence for a required gate", () => {
    withWorkspace((root) => {
        const record = baseRecord();
        record.pilotEvidence = record.pilotEvidence.slice(0, 1);
        const errors = validateLaunchGatesRecord(record, {
            workspaceRoot: root,
            registry: new Map(),
        });
        assert.ok(
            errors.some((error) =>
                error.includes(
                    'required launch gate "project-scoped-rollback" has no passed pilot evidence',
                ),
            ),
        );
    });
});

test("rejects production project support without launch-gate approval", () => {
    withWorkspace((root) => {
        const registry = new Map([
            [
                "issuer-research",
                projectRecord("issuer-research", {
                    supportedEnvironments: ["preview", "production"],
                    releaseApprovers: {
                        preview: ["team-investment-research"],
                        production: ["team-investment-research"],
                    },
                }),
            ],
            ["portfolio-exposure", projectRecord("portfolio-exposure")],
        ]);
        const errors = validateLaunchGatesRecord(baseRecord(), {
            workspaceRoot: root,
            registry,
        });
        assert.ok(
            errors.some((error) =>
                error.includes(
                    'project "issuer-research" declares production support but is not approved',
                ),
            ),
        );
    });
});

test("reports a missing launch-gates configuration file", () => {
    withWorkspace((root) => {
        assert.deepEqual(readLaunchGates(root), {
            launchGates: undefined,
            errors: ["configuration/launch-gates.json is missing."],
        });
    });
});

test("reports invalid launch-gates JSON", () => {
    withWorkspace((root) => {
        writeFile(root, "configuration/launch-gates.json", "{not json");
        const result = readLaunchGates(root);
        assert.equal(result.launchGates, undefined);
        assert.equal(result.errors.length, 1);
        assert.ok(
            result.errors[0].startsWith(
                "configuration/launch-gates.json is not valid JSON: ",
            ),
        );
    });
});

test("prefixes record validation errors with the launch-gates file path", () => {
    withWorkspace((root) => {
        writeFile(
            root,
            "configuration/launch-gates.json",
            JSON.stringify({ schemaVersion: 2 }),
        );
        const result = readLaunchGates(root, { registry: new Map() });
        assert.deepEqual(result.launchGates, { schemaVersion: 2 });
        assert.deepEqual(result.errors, [
            "configuration/launch-gates.json: schemaVersion must be 1.",
            "configuration/launch-gates.json: productionOnboarding must be an object.",
            "configuration/launch-gates.json: gates must be a non-empty array.",
            "configuration/launch-gates.json: pilotEvidence must be a non-empty array.",
        ]);
    });
});

test("reads and validates a valid launch-gates configuration", () => {
    withWorkspace((root) => {
        const registry = new Map([
            ["issuer-research", projectRecord("issuer-research")],
            ["portfolio-exposure", projectRecord("portfolio-exposure")],
        ]);
        writeFile(
            root,
            "configuration/launch-gates.json",
            JSON.stringify(baseRecord()),
        );
        assert.deepEqual(readLaunchGates(root, { registry }), {
            launchGates: baseRecord(),
            errors: [],
        });
    });
});

test("rejects a non-object launch-gates record", () => {
    assert.deepEqual(validateLaunchGatesRecord(null), [
        "Launch gates record must be a JSON object.",
    ]);
    assert.deepEqual(validateLaunchGatesRecord([]), [
        "Launch gates record must be a JSON object.",
    ]);
});

test("rejects duplicate and malformed production onboarding lists", () => {
    assert.deepEqual(
        validateLaunchGatesRecord({
            schemaVersion: 1,
            productionOnboarding: {
                requiredGates: ["smoke", "smoke"],
                approvedProjects: ["p", "p"],
            },
            gates: [],
            pilotEvidence: [],
        }),
        [
            "productionOnboarding.requiredGates must not contain duplicates.",
            "productionOnboarding.approvedProjects must not contain duplicates.",
            "gates must be a non-empty array.",
            "pilotEvidence must be a non-empty array.",
        ],
    );
    assert.deepEqual(
        validateLaunchGatesRecord({
            schemaVersion: 1,
            productionOnboarding: {
                requiredGates: [],
                approvedProjects: "issuer-research",
            },
            gates: [],
            pilotEvidence: [],
        }),
        [
            "productionOnboarding.requiredGates must be a non-empty array of gate IDs.",
            "productionOnboarding.approvedProjects must be an array of project IDs.",
            "gates must be a non-empty array.",
            "pilotEvidence must be a non-empty array.",
        ],
    );
});

test("reports gate, evidence and onboarding errors in declaration order", () => {
    withWorkspace((root) => {
        const registry = new Map([
            ["portfolio-exposure", projectRecord("portfolio-exposure")],
        ]);
        const record = {
            schemaVersion: 2,
            productionOnboarding: {
                requiredGates: ["missing-gate"],
                approvedProjects: ["issuer-research"],
            },
            gates: [
                {
                    id: "dup",
                    description: "",
                    suite: "tests/missing.spec.ts",
                    command: "",
                },
                {
                    id: "dup",
                    description: "Duplicate gate.",
                    suite: "tests/release/release-catalogue.spec.ts",
                    command: "npm run test:release",
                },
            ],
            pilotEvidence: [
                {
                    gate: "unknown-gate",
                    status: "bogus",
                    suite: "tests/missing.spec.ts",
                    command: "",
                    recordedAt: "nope",
                    workflowId: "missing-workspace",
                    projectIds: ["ghost"],
                    projectId: "ghost",
                    fromReleaseId: "issuer-research-1.3.0",
                    unaffectedProjectId: "ghost-2",
                    unaffectedReleaseId: "ghost-2-1.0.0",
                },
            ],
        };
        assert.deepEqual(
            validateLaunchGatesRecord(record, {
                workspaceRoot: root,
                registry,
            }),
            [
                "schemaVersion must be 1.",
                "gates[0].description must be a non-empty string.",
                "gates[0].suite must reference an existing test suite.",
                "gates[0].command must be a non-empty string.",
                'gates[1].id "dup" must be unique.',
                'productionOnboarding.requiredGates entry "missing-gate" is not declared in gates.',
                "pilotEvidence[0].gate must reference a declared gate.",
                "pilotEvidence[0].status must be one of passed, failed or pending.",
                "pilotEvidence[0].suite must reference an existing test suite.",
                "pilotEvidence[0].command must be a non-empty string.",
                "pilotEvidence[0].recordedAt must be a valid date string.",
                "pilotEvidence[0].workflowId must reference an existing composition fixture.",
                'pilotEvidence[0].projectIds entry "ghost" is not registered.',
                'pilotEvidence[0].projectId "ghost" is not registered.',
                'pilotEvidence[0].fromReleaseId must reference an existing release descriptor for "ghost".',
                "pilotEvidence[0].unaffectedProjectId must reference a registered project.",
                'required launch gate "missing-gate" has no passed pilot evidence.',
                'productionOnboarding.approvedProjects cannot be used while required gate "missing-gate" has no passed evidence.',
                'productionOnboarding.approvedProjects entry "issuer-research" is not registered.',
            ],
        );
    });
});

test("requires production support and approvers for approved projects and flags unapproved production projects", () => {
    withWorkspace((root) => {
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
        const record = {
            schemaVersion: 1,
            productionOnboarding: {
                requiredGates: ["smoke"],
                approvedProjects: ["issuer-research"],
            },
            gates: [
                {
                    id: "smoke",
                    description: "Hosted smoke test.",
                    suite: "tests/release/release-catalogue.spec.ts",
                    command: "npm run test:release",
                },
            ],
            pilotEvidence: [
                {
                    gate: "smoke",
                    status: "passed",
                    suite: "tests/release/release-catalogue.spec.ts",
                    command: "npm run test:release",
                    recordedAt: "2026-12-26",
                },
            ],
        };
        assert.deepEqual(
            validateLaunchGatesRecord(record, {
                workspaceRoot: root,
                registry,
            }),
            [
                'productionOnboarding.approvedProjects entry "issuer-research" must declare production in supportedEnvironments.',
                'productionOnboarding.approvedProjects entry "issuer-research" requires explicit production release approvers.',
                'project "portfolio-exposure" declares production support but is not approved in configuration/launch-gates.json productionOnboarding.approvedProjects.',
            ],
        );
    });
});

test("allows production approval only when gates pass and the project declares production approvers", () => {
    withWorkspace((root) => {
        const registry = new Map([
            [
                "issuer-research",
                projectRecord("issuer-research", {
                    supportedEnvironments: ["preview", "production"],
                    releaseApprovers: {
                        preview: ["team-investment-research"],
                        production: ["team-investment-research"],
                    },
                }),
            ],
            ["portfolio-exposure", projectRecord("portfolio-exposure")],
        ]);
        const record = baseRecord();
        record.productionOnboarding.approvedProjects = ["issuer-research"];
        assert.deepEqual(
            validateLaunchGatesRecord(record, {
                workspaceRoot: root,
                registry,
            }),
            [],
        );

        record.pilotEvidence[1].status = "failed";
        const failedErrors = validateLaunchGatesRecord(record, {
            workspaceRoot: root,
            registry,
        });
        assert.ok(
            failedErrors.some((error) =>
                error.includes(
                    'productionOnboarding.approvedProjects cannot be used while required gate "project-scoped-rollback" has no passed evidence',
                ),
            ),
        );
    });
});
