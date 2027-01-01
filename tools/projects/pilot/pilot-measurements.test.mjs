import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import {
    readPilotMeasurements,
    validatePilotMeasurementsRecord,
} from "./pilot-measurements.mjs";

function writeFile(root, relativePath, content = "{}") {
    const filePath = path.join(root, relativePath);
    mkdirSync(path.dirname(filePath), { recursive: true });
    writeFileSync(filePath, content);
}

function withWorkspace(callback) {
    const root = mkdtempSync(path.join(os.tmpdir(), "pilot-measurements-"));
    try {
        writeFile(root, "tests/evidence.spec.ts", "// suite\n");
        writeFile(
            root,
            "configuration/releases/showcase-examples/showcase-examples-1.1.0.json",
        );
        writeFile(
            root,
            "configuration/releases/showcase-examples/showcase-examples-1.2.0.json",
        );
        callback(root);
    } finally {
        rmSync(root, { recursive: true, force: true });
    }
}

function registry() {
    return new Map([
        [
            "showcase-examples",
            { projectId: "showcase-examples", sharedPackages: [] },
        ],
    ]);
}

function measurementsRecord() {
    return {
        schemaVersion: 1,
        environment: "development",
        recordedAt: "2026-12-26",
        commands: ["npm run test:release"],
        metrics: {
            releaseLeadTime: {
                projectId: "showcase-examples",
                releaseId: "showcase-examples-1.1.0",
                valueMs: 2500,
                budgetMs: 30000,
                source: "tests/evidence.spec.ts",
                command: "npm run test:release",
            },
            catalogueStartupRequests: {
                catalogueRequests: 1,
                budgetCatalogueRequests: 1,
                usedRemoteEntryRequests: 3,
                unusedRemoteEntryRequests: 0,
                budgetUnusedRemoteEntryRequests: 0,
                source: "tests/evidence.spec.ts",
                command: "npm run test:release",
            },
            rollbackTime: {
                projectId: "showcase-examples",
                failedReleaseId: "showcase-examples-1.1.0",
                restoredReleaseId: "showcase-examples-1.2.0",
                valueMs: 1200,
                budgetMs: 30000,
                source: "tests/evidence.spec.ts",
                command: "npm run test:release",
            },
        },
    };
}

test("validates recorded pilot measurements against current fixtures", () => {
    withWorkspace((root) => {
        assert.deepEqual(
            validatePilotMeasurementsRecord(measurementsRecord(), {
                workspaceRoot: root,
                registry: registry(),
            }),
            [],
        );
    });
});

test("rejects missing metrics and over-budget timings", () => {
    withWorkspace((root) => {
        const record = measurementsRecord();
        delete record.metrics.rollbackTime;
        record.metrics.releaseLeadTime.valueMs = 40000;
        record.metrics.catalogueStartupRequests.unusedRemoteEntryRequests = 1;
        const errors = validatePilotMeasurementsRecord(record, {
            workspaceRoot: root,
            registry: registry(),
        });
        assert.ok(
            errors.some((error) =>
                error.includes("metrics.rollbackTime is missing"),
            ),
        );
        assert.ok(
            errors.some((error) => error.includes("valueMs <= budgetMs")),
        );
        assert.ok(
            errors.some((error) =>
                error.includes("within budgetUnusedRemoteEntryRequests"),
            ),
        );
    });
});

test("reads pilot measurements and reports missing, invalid JSON and prefixed record errors", () => {
    const root = mkdtempSync(path.join(os.tmpdir(), "pilot-read-"));
    try {
        assert.deepEqual(readPilotMeasurements(root), {
            measurements: undefined,
            errors: ["configuration/measurements/pilot.json is missing."],
        });
        writeFile(root, "configuration/measurements/pilot.json", "{not json");
        const invalidJson = readPilotMeasurements(root);
        assert.equal(invalidJson.measurements, undefined);
        assert.equal(invalidJson.errors.length, 1);
        assert.match(
            invalidJson.errors[0],
            /^configuration\/measurements\/pilot\.json is not valid JSON:/,
        );
        writeFile(
            root,
            "configuration/measurements/pilot.json",
            JSON.stringify({ schemaVersion: 2 }),
        );
        assert.deepEqual(readPilotMeasurements(root), {
            measurements: { schemaVersion: 2 },
            errors: [
                "configuration/measurements/pilot.json: schemaVersion must be 1.",
                "configuration/measurements/pilot.json: environment must be a non-empty string.",
                "configuration/measurements/pilot.json: recordedAt must be a valid date string.",
                "configuration/measurements/pilot.json: commands must be a non-empty array of command strings.",
                "configuration/measurements/pilot.json: metrics must be an object.",
            ],
        });
    } finally {
        rmSync(root, { recursive: true, force: true });
    }
});

test("validates pilot measurement structure, evidence references and startup budgets", () => {
    withWorkspace((root) => {
        assert.deepEqual(validatePilotMeasurementsRecord(null, {}), [
            "Pilot measurements record must be a JSON object.",
        ]);
        const record = measurementsRecord();
        record.environment = " ";
        record.recordedAt = "not-a-date";
        record.commands = [];
        record.metrics.unknown = {};
        record.metrics.releaseLeadTime = {
            ...record.metrics.releaseLeadTime,
            valueMs: 0,
            budgetMs: 10,
            source: "missing.txt",
            command: "",
            projectId: "missing-project",
        };
        record.metrics.rollbackTime = {
            ...record.metrics.rollbackTime,
            failedReleaseId: "",
            restoredReleaseId: "showcase-examples-9.9.9",
        };
        record.metrics.catalogueStartupRequests = "bad";
        const errors = validatePilotMeasurementsRecord(record, {
            workspaceRoot: root,
            registry: registry(),
        });
        for (const expected of [
            "environment must be a non-empty string.",
            "recordedAt must be a valid date string.",
            "commands must be a non-empty array of command strings.",
            "metrics.unknown is not a recognized pilot metric.",
            "metrics.releaseLeadTime must declare positive integer valueMs and budgetMs with valueMs <= budgetMs.",
            "metrics.releaseLeadTime.source must reference an existing evidence file.",
            "metrics.releaseLeadTime.command must be a non-empty string.",
            "metrics.releaseLeadTime.projectId must reference a registered project.",
            "metrics.releaseLeadTime.releaseId must reference an existing release descriptor for the project.",
            "metrics.rollbackTime.failedReleaseId must reference an existing release descriptor for the project.",
            "metrics.rollbackTime.restoredReleaseId must reference an existing release descriptor for the project.",
            "metrics.catalogueStartupRequests must be an object.",
        ]) {
            assert.ok(errors.includes(expected), `expected error: ${expected}`);
        }

        const record2 = measurementsRecord();
        record2.metrics.catalogueStartupRequests = {
            catalogueRequests: 0,
            budgetCatalogueRequests: 0,
            usedRemoteEntryRequests: -1,
            unusedRemoteEntryRequests: 5,
            budgetUnusedRemoteEntryRequests: 1,
            source: "missing.txt",
            command: "",
        };
        const errors2 = validatePilotMeasurementsRecord(record2, {
            workspaceRoot: root,
            registry: registry(),
        });
        for (const expected of [
            "metrics.catalogueStartupRequests must declare positive integer catalogueRequests and budgetCatalogueRequests with catalogueRequests <= budgetCatalogueRequests.",
            "metrics.catalogueStartupRequests must declare non-negative remote entry counts within budgetUnusedRemoteEntryRequests.",
            "metrics.catalogueStartupRequests.source must reference an existing evidence file.",
            "metrics.catalogueStartupRequests.command must be a non-empty string.",
        ]) {
            assert.ok(
                errors2.includes(expected),
                `expected error: ${expected}`,
            );
        }
    });
});
