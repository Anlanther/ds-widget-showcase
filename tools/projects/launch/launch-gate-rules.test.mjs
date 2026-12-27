import assert from "node:assert/strict";
import test from "node:test";
import {
    validateGateEntries,
    validateGateEntry,
    validateRequiredGateDeclarations,
    validateRequiredGateEvidence,
} from "./launch-gate-rules.mjs";

const deps = {
    workspaceRoot: "root",
    fileExists: (_root, relativePath) =>
        relativePath === "tests/smoke.spec.ts",
};

test("validates a gate entry and reports errors in field order", () => {
    assert.deepEqual(
        validateGateEntry(
            {
                id: "Bad Gate",
                description: "",
                suite: "tests/missing.spec.ts",
                command: "",
            },
            0,
            new Set(),
            deps,
        ),
        [
            "gates[0].id must be a kebab-case string.",
            "gates[0].description must be a non-empty string.",
            "gates[0].suite must reference an existing test suite.",
            "gates[0].command must be a non-empty string.",
        ],
    );
    assert.deepEqual(
        validateGateEntry("not-an-object", 1, new Set(), deps),
        ["gates[1] must be an object."],
    );
    const seenGateIds = new Set(["smoke"]);
    assert.deepEqual(
        validateGateEntry(
            {
                id: "smoke",
                description: "Hosted smoke test.",
                suite: "tests/smoke.spec.ts",
                command: "npm run test:release",
            },
            2,
            seenGateIds,
            deps,
        ),
        ['gates[2].id "smoke" must be unique.'],
    );
});

test("validates gate arrays and collects unique gate IDs", () => {
    assert.deepEqual(validateGateEntries(undefined, deps), {
        gateIds: new Set(),
        errors: ["gates must be a non-empty array."],
    });
    assert.deepEqual(validateGateEntries([], deps), {
        gateIds: new Set(),
        errors: ["gates must be a non-empty array."],
    });
    const result = validateGateEntries(
        [
            {
                id: "smoke",
                description: "Hosted smoke test.",
                suite: "tests/smoke.spec.ts",
                command: "npm run test:release",
            },
            {
                id: "rollback",
                description: "Rollback drill.",
                suite: "tests/missing.spec.ts",
                command: "npm run test:release",
            },
        ],
        deps,
    );
    assert.deepEqual([...result.gateIds], ["smoke", "rollback"]);
    assert.deepEqual(result.errors, [
        "gates[1].suite must reference an existing test suite.",
    ]);
});

test("checks required gate declarations against declared gates", () => {
    const gateIds = new Set(["smoke"]);
    assert.deepEqual(
        validateRequiredGateDeclarations(["smoke", "rollback"], [], gateIds),
        ['productionOnboarding.requiredGates entry "rollback" is not declared in gates.'],
    );
    assert.deepEqual(
        validateRequiredGateDeclarations(["rollback"], undefined, gateIds),
        [],
    );
});

test("reports required gates without passed pilot evidence", () => {
    assert.deepEqual(
        validateRequiredGateEvidence(
            ["smoke", "rollback"],
            new Set(["smoke"]),
        ),
        ['required launch gate "rollback" has no passed pilot evidence.'],
    );
    assert.deepEqual(
        validateRequiredGateEvidence(["smoke"], new Set(["smoke"])),
        [],
    );
});
