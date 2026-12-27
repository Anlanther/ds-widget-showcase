import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import {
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
