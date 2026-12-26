import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import {
    loadCompositionFixtures,
    readPilotMeasurements,
    summarizeCrossDomainReuse,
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
            "configuration/apps/operational-risk/composition.json",
            JSON.stringify({ workflowId: "operational-risk" }),
        );
        writeFile(
            root,
            "configuration/releases/issuer-research/issuer-research-1.3.0.json",
        );
        writeFile(
            root,
            "configuration/releases/issuer-research/issuer-research-1.2.0.json",
        );
        callback(root);
    } finally {
        rmSync(root, { recursive: true, force: true });
    }
}

function registryWithSharedPackage() {
    return new Map([
        [
            "issuer-research",
            {
                projectId: "issuer-research",
                sharedPackages: [
                    {
                        package: "@widget-kit/instrument",
                        supportedConsumers: [
                            "issuer-research",
                            "portfolio-exposure",
                        ],
                    },
                ],
            },
        ],
    ]);
}

function definitions() {
    return [
        {
            workflowId: "operational-risk",
            ownerProjectId: "operational-risk",
            workspaces: [
                {
                    placements: [
                        { widgetType: "security-search" },
                        { widgetType: "portfolio-exposure" },
                    ],
                },
            ],
        },
        {
            workflowId: "research-workspace",
            ownerProjectId: "issuer-research",
            workspaces: [
                {
                    placements: [
                        { widgetType: "security-search" },
                        { widgetType: "credit-ratings" },
                        { widgetType: "portfolio-exposure" },
                    ],
                },
            ],
        },
    ];
}

function inventory() {
    return {
        widgets: [
            {
                projectId: "issuer-research",
                metadata: { type: "security-search" },
            },
            {
                projectId: "issuer-research",
                metadata: { type: "credit-ratings" },
            },
            {
                projectId: "portfolio-exposure",
                metadata: { type: "portfolio-exposure" },
            },
        ],
    };
}

test("computes cross-domain reuse from composition fixtures and shared package records", () => {
    const summary = summarizeCrossDomainReuse({
        definitions: definitions(),
        inventory: inventory(),
        registry: registryWithSharedPackage(),
    });
    assert.deepEqual(summary, {
        workflowsTotal: 2,
        crossDomainWorkflows: 2,
        crossDomainPlacements: 3,
        widgetTypesReusedAcrossWorkflows: 2,
        sharedPackagesWithMultipleConsumers: 1,
    });
});

function measurementsRecord(summary) {
    return {
        schemaVersion: 1,
        environment: "development",
        recordedAt: "2026-12-26",
        commands: ["npm run test:release"],
        metrics: {
            crossDomainReuse: summary,
            timeToComposeWorkspace: {
                workflowId: "operational-risk",
                valueMs: 1500,
                budgetMs: 30000,
                source: "tests/evidence.spec.ts",
                command:
                    "npm run test:visual -- tests/compositions/workflow-expansion.spec.ts",
            },
            releaseLeadTime: {
                projectId: "issuer-research",
                releaseId: "issuer-research-1.3.0",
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
                projectId: "issuer-research",
                failedReleaseId: "issuer-research-1.3.0",
                restoredReleaseId: "issuer-research-1.2.0",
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
        const summary = summarizeCrossDomainReuse({
            definitions: definitions(),
            inventory: inventory(),
            registry: registryWithSharedPackage(),
        });
        const record = measurementsRecord(summary);
        assert.deepEqual(
            validatePilotMeasurementsRecord(record, {
                workspaceRoot: root,
                registry: registryWithSharedPackage(),
                inventory: inventory(),
                definitions: definitions(),
            }),
            [],
        );
    });
});

test("rejects stale cross-domain counts, missing metrics and over-budget timings", () => {
    withWorkspace((root) => {
        const summary = summarizeCrossDomainReuse({
            definitions: definitions(),
            inventory: inventory(),
            registry: registryWithSharedPackage(),
        });
        const record = measurementsRecord({ ...summary, workflowsTotal: 99 });
        delete record.metrics.rollbackTime;
        record.metrics.timeToComposeWorkspace.valueMs = 40000;
        record.metrics.catalogueStartupRequests.unusedRemoteEntryRequests = 1;
        const errors = validatePilotMeasurementsRecord(record, {
            workspaceRoot: root,
            registry: registryWithSharedPackage(),
            inventory: inventory(),
            definitions: definitions(),
        });
        assert.ok(
            errors.some((error) =>
                error.includes("crossDomainReuse.workflowsTotal is stale"),
            ),
        );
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

test("loads composition fixtures and reports invalid JSON", () => {
    const emptyRoot = mkdtempSync(path.join(os.tmpdir(), "pilot-empty-"));
    try {
        assert.deepEqual(loadCompositionFixtures(emptyRoot), {
            definitions: [],
            errors: [],
        });
    } finally {
        rmSync(emptyRoot, { recursive: true, force: true });
    }
    withWorkspace((root) => {
        assert.deepEqual(loadCompositionFixtures(root), {
            definitions: [{ workflowId: "operational-risk" }],
            errors: [],
        });
        writeFile(root, "configuration/apps/broken/composition.json", "{");
        writeFile(root, "configuration/apps/array/composition.json", "[]");
        const result = loadCompositionFixtures(root);
        assert.equal(result.definitions.length, 1);
        assert.equal(result.errors.length, 1);
        assert.match(
            result.errors[0],
            /^configuration\/apps\/broken\/composition\.json is not valid JSON:/,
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
        assert.deepEqual(readPilotMeasurements(root, { definitions: [] }), {
            measurements: { schemaVersion: 2 },
            errors: [
                "configuration/measurements/pilot.json: schemaVersion must be 1.",
                "configuration/measurements/pilot.json: environment must be a non-empty string.",
                "configuration/measurements/pilot.json: recordedAt must be a valid date string.",
                "configuration/measurements/pilot.json: commands must be a non-empty array of command strings.",
                "configuration/measurements/pilot.json: metrics must be an object.",
            ],
        });
        writeFile(root, "configuration/apps/broken/composition.json", "{");
        const withFixtureError = readPilotMeasurements(root);
        assert.match(
            withFixtureError.errors[0],
            /^configuration\/apps\/broken\/composition\.json is not valid JSON:/,
        );
        assert.ok(
            withFixtureError.errors.some((error) =>
                error.startsWith(
                    "configuration/measurements/pilot.json: schemaVersion must be 1.",
                ),
            ),
        );
    } finally {
        rmSync(root, { recursive: true, force: true });
    }
});

test("validates pilot measurement structure, evidence references and startup budgets", () => {
    withWorkspace((root) => {
        const summary = summarizeCrossDomainReuse({
            definitions: definitions(),
            inventory: inventory(),
            registry: registryWithSharedPackage(),
        });
        assert.deepEqual(
            validatePilotMeasurementsRecord(null, { workspaceRoot: root }),
            ["Pilot measurements record must be a JSON object."],
        );
        const record = measurementsRecord(summary);
        record.environment = " ";
        record.recordedAt = "not-a-date";
        record.commands = [];
        record.metrics.unknown = {};
        record.metrics.crossDomainReuse = "yes";
        record.metrics.timeToComposeWorkspace = [];
        record.metrics.releaseLeadTime = {
            ...measurementsRecord(summary).metrics.releaseLeadTime,
            valueMs: 0,
            budgetMs: 10,
            source: "missing.txt",
            command: "",
            projectId: "missing-project",
        };
        record.metrics.rollbackTime = {
            ...measurementsRecord(summary).metrics.rollbackTime,
            failedReleaseId: "",
            restoredReleaseId: "issuer-research-9.9.9",
        };
        record.metrics.catalogueStartupRequests = "bad";
        const errors = validatePilotMeasurementsRecord(record, {
            workspaceRoot: root,
            registry: registryWithSharedPackage(),
            inventory: inventory(),
            definitions: definitions(),
        });
        for (const expected of [
            "environment must be a non-empty string.",
            "recordedAt must be a valid date string.",
            "commands must be a non-empty array of command strings.",
            "metrics.unknown is not a recognized pilot metric.",
            "metrics.crossDomainReuse must be an object.",
            "metrics.timeToComposeWorkspace must be an object.",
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

        const record2 = measurementsRecord(summary);
        record2.metrics.timeToComposeWorkspace = {
            ...record2.metrics.timeToComposeWorkspace,
            workflowId: "missing",
            valueMs: 10,
            budgetMs: 5,
            source: "missing.txt",
            command: "",
        };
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
            registry: registryWithSharedPackage(),
            inventory: inventory(),
            definitions: definitions(),
        });
        for (const expected of [
            "metrics.timeToComposeWorkspace must declare positive integer valueMs and budgetMs with valueMs <= budgetMs.",
            "metrics.timeToComposeWorkspace.source must reference an existing evidence file.",
            "metrics.timeToComposeWorkspace.command must be a non-empty string.",
            "metrics.timeToComposeWorkspace.workflowId must reference an existing composition fixture.",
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
