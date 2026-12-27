import assert from "node:assert/strict";
import test from "node:test";
import { validateEvidenceEntries } from "./launch-evidence-rules.mjs";

const gateIds = new Set(["smoke"]);
const registry = new Map([
    ["issuer-research", { projectId: "issuer-research" }],
    ["portfolio-exposure", { projectId: "portfolio-exposure" }],
]);
const deps = {
    gateIds,
    registry,
    workspaceRoot: "root",
    fileExists: (_root, relativePath) =>
        relativePath === "tests/smoke.spec.ts" ||
        relativePath ===
            "configuration/apps/research-workspace/composition.json",
    releaseFileExists: (_root, projectId, releaseId) =>
        projectId === "issuer-research" && releaseId === "issuer-research-1.3.0",
};

test("accepts valid pilot evidence and collects passed gates", () => {
    const result = validateEvidenceEntries(
        [
            {
                gate: "smoke",
                status: "passed",
                workflowId: "research-workspace",
                projectIds: ["issuer-research", "portfolio-exposure"],
                suite: "tests/smoke.spec.ts",
                command: "npm run test:release",
                recordedAt: "2026-12-26",
            },
            {
                gate: "smoke",
                status: "pending",
                projectId: "issuer-research",
                fromReleaseId: "issuer-research-1.3.0",
                unaffectedProjectId: "portfolio-exposure",
                suite: "tests/smoke.spec.ts",
                command: "npm run test:release",
                recordedAt: "2026-12-26",
            },
        ],
        deps,
    );
    assert.deepEqual(result, { passedGates: new Set(["smoke"]), errors: [] });
});

test("reports an empty or non-array evidence list", () => {
    assert.deepEqual(validateEvidenceEntries(undefined, deps), {
        passedGates: new Set(),
        errors: ["pilotEvidence must be a non-empty array."],
    });
    assert.deepEqual(validateEvidenceEntries([], deps), {
        passedGates: new Set(),
        errors: ["pilotEvidence must be a non-empty array."],
    });
});

test("reports evidence entry errors in field order", () => {
    const result = validateEvidenceEntries(
        [
            "not-an-object",
            {
                gate: "unknown-gate",
                status: "bogus",
                workflowId: "missing-workspace",
                projectIds: ["ghost"],
                projectId: "ghost",
                fromReleaseId: "ghost-1.0.0",
                toReleaseId: "ghost-1.1.0",
                unaffectedProjectId: "ghost-2",
                unaffectedReleaseId: "ghost-2-1.0.0",
                suite: "tests/missing.spec.ts",
                command: "",
                recordedAt: "nope",
            },
            {
                gate: "smoke",
                status: "failed",
                projectIds: [],
                projectId: "",
                unaffectedProjectId: "portfolio-exposure",
                unaffectedReleaseId: "missing-1.0.0",
                suite: "tests/smoke.spec.ts",
                command: "npm run test:release",
                recordedAt: "2026-12-26",
            },
        ],
        deps,
    );
    assert.deepEqual(result.passedGates, new Set());
    assert.deepEqual(result.errors, [
        "pilotEvidence[0] must be an object.",
        "pilotEvidence[1].gate must reference a declared gate.",
        "pilotEvidence[1].status must be one of passed, failed or pending.",
        "pilotEvidence[1].suite must reference an existing test suite.",
        "pilotEvidence[1].command must be a non-empty string.",
        "pilotEvidence[1].recordedAt must be a valid date string.",
        "pilotEvidence[1].workflowId must reference an existing composition fixture.",
        'pilotEvidence[1].projectIds entry "ghost" is not registered.',
        'pilotEvidence[1].projectId "ghost" is not registered.',
        'pilotEvidence[1].fromReleaseId must reference an existing release descriptor for "ghost".',
        'pilotEvidence[1].toReleaseId must reference an existing release descriptor for "ghost".',
        "pilotEvidence[1].unaffectedProjectId must reference a registered project.",
        "pilotEvidence[2].projectIds must be a non-empty array of project IDs.",
        "pilotEvidence[2].projectId must be a non-empty string.",
        'pilotEvidence[2].unaffectedReleaseId must reference an existing release descriptor for "portfolio-exposure".',
    ]);
});
