import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { validateLaunchGatesRecord } from "./launch-gates.mjs";

function writeFile(root, relativePath, content = "{}") {
    const filePath = path.join(root, relativePath);
    mkdirSync(path.dirname(filePath), { recursive: true });
    writeFileSync(filePath, content);
}

function withWorkspace(callback) {
    const root = mkdtempSync(path.join(os.tmpdir(), "launch-gates-"));
    try {
        writeFile(root, "tests/release/release-catalogue.spec.ts", "// suite\n");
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
        releaseApprovers = { preview: ["team-core"], development: ["team-core"] },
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
