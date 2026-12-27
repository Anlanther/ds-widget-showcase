import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import {
    descriptorFromBuild,
    loadReleaseDescriptor,
    parseReleaseEvidence,
} from "./publish-descriptor.mjs";
import { loadReleaseConfigurationOrThrow } from "../records/release-fixtures.mjs";
import { computeDirectoryDigest } from "./registry-assets.mjs";

const WORKSPACE_ROOT = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    "../../..",
);
const COMMIT = "0123456789abcdef0123456789abcdef01234567";
const EVIDENCE =
    "tests/compositions/research-workspace.spec.ts|npm run test:visual -- tests/compositions/research-workspace.spec.ts";

function withTempDirectory(callback) {
    const directory = mkdtempSync(
        path.join(os.tmpdir(), "publish-descriptor-test-"),
    );
    try {
        return callback(directory);
    } finally {
        rmSync(directory, { recursive: true, force: true });
    }
}

function createIssuerResearchBuildRoot(directory, configuration) {
    const buildRoot = path.join(directory, "build");
    const widgets = configuration.inventory.widgets.filter(
        (widget) => widget.projectId === "issuer-research",
    );
    for (const widget of widgets) {
        const sourceDirectory = path.join(
            buildRoot,
            widget.metadata.type,
            "browser",
        );
        mkdirSync(sourceDirectory, { recursive: true });
        writeFileSync(
            path.join(sourceDirectory, "remoteEntry.js"),
            `// ${widget.metadata.type}\n`,
        );
    }
    return buildRoot;
}

test("parseReleaseEvidence trims entries and defaults status to passed", () => {
    assert.deepEqual(parseReleaseEvidence([" tests/a.spec.ts | npm run a "]), [
        {
            suite: "tests/a.spec.ts",
            command: "npm run a",
            status: "passed",
        },
    ]);
    assert.deepEqual(parseReleaseEvidence([]), []);
});

test("parseReleaseEvidence rejects malformed and missing evidence", () => {
    assert.throws(
        () => parseReleaseEvidence(["tests/a.spec.ts"], undefined),
        /Evidence "tests\/a\.spec\.ts" must use the format <suite>\|<command>\./,
    );
    const registryRecord = {
        e2eSuites: [
            {
                integration: true,
                specs: ["tests/a.spec.ts", "tests/b.spec.ts"],
            },
        ],
    };
    assert.throws(
        () => parseReleaseEvidence([], registryRecord),
        /Provide at least one --evidence "<suite>\|<command>" entry; registered integration suites: tests\/a\.spec\.ts, tests\/b\.spec\.ts\./,
    );
    assert.throws(
        () => parseReleaseEvidence([], {}),
        /registered integration suites: \(none\)\./,
    );
});

test("descriptorFromBuild rejects unknown projects and projects without widgets", () => {
    assert.throws(
        () =>
            descriptorFromBuild({
                projectId: "issuer-research",
                version: "9.9.9",
                releaseId: "issuer-research-9.9.9",
                commit: COMMIT,
                evidence: [],
                context: {
                    registry: new Map(),
                    inventory: { widgets: [] },
                    hostProfile: { approvedRemoteOrigins: [] },
                },
                workspaceRootPath: WORKSPACE_ROOT,
                buildRootPath: WORKSPACE_ROOT,
            }),
        /Unknown project "issuer-research"\./,
    );
    assert.throws(
        () =>
            descriptorFromBuild({
                projectId: "issuer-research",
                version: "9.9.9",
                releaseId: "issuer-research-9.9.9",
                commit: COMMIT,
                evidence: [],
                context: {
                    registry: new Map([["issuer-research", {}]]),
                    inventory: { widgets: [] },
                    hostProfile: { approvedRemoteOrigins: [] },
                },
                workspaceRootPath: WORKSPACE_ROOT,
                buildRootPath: WORKSPACE_ROOT,
            }),
        /Project "issuer-research" has no widget remotes\./,
    );
});

test("descriptorFromBuild builds a validated descriptor from project metadata", () => {
    withTempDirectory((directory) => {
        const configuration = loadReleaseConfigurationOrThrow(WORKSPACE_ROOT);
        const buildRoot = createIssuerResearchBuildRoot(
            directory,
            configuration,
        );
        const descriptor = descriptorFromBuild({
            projectId: "issuer-research",
            version: "9.9.9",
            releaseId: "issuer-research-9.9.9",
            commit: COMMIT,
            evidence: [EVIDENCE],
            context: configuration,
            workspaceRootPath: WORKSPACE_ROOT,
            buildRootPath: buildRoot,
        });
        assert.equal(descriptor.schemaVersion, 1);
        assert.equal(descriptor.projectId, "issuer-research");
        assert.equal(descriptor.releaseId, "issuer-research-9.9.9");
        assert.equal(descriptor.buildCommit, COMMIT);
        assert.equal(descriptor.widgets.length, 2);
        const creditRatings = descriptor.widgets.find(
            (widget) => widget.widgetType === "credit-ratings",
        );
        assert.equal(
            creditRatings.remoteEntry,
            "http://localhost:4300/releases/widgets/issuer-research/credit-ratings/9.9.9/remoteEntry.js",
        );
        assert.equal(
            creditRatings.digest,
            computeDirectoryDigest(
                path.join(buildRoot, "credit-ratings", "browser"),
            ),
        );
    });
});

test("loadReleaseDescriptor loads fixtures, builds from options and rejects non-objects", () => {
    const configuration = loadReleaseConfigurationOrThrow(WORKSPACE_ROOT);
    const fixture = loadReleaseDescriptor(
        {
            descriptor:
                "configuration/releases/issuer-research/issuer-research-1.2.0.json",
        },
        configuration,
        WORKSPACE_ROOT,
    );
    assert.equal(fixture.releaseId, "issuer-research-1.2.0");

    assert.throws(
        () =>
            loadReleaseDescriptor(
                { project: "issuer-research" },
                configuration,
                WORKSPACE_ROOT,
            ),
        /Provide --descriptor <path> or both --project <id> and --version <semver>\./,
    );

    withTempDirectory((directory) => {
        const buildRoot = createIssuerResearchBuildRoot(
            directory,
            configuration,
        );
        const built = loadReleaseDescriptor(
            {
                project: "issuer-research",
                version: "9.9.9",
                releaseId: null,
                commit: COMMIT,
                evidence: [EVIDENCE],
                buildRoot,
            },
            configuration,
            WORKSPACE_ROOT,
        );
        assert.equal(built.releaseId, "issuer-research-9.9.9");

        const invalidPath = path.join(directory, "invalid.json");
        writeFileSync(invalidPath, "[]");
        assert.throws(
            () =>
                loadReleaseDescriptor(
                    { descriptor: invalidPath },
                    configuration,
                    WORKSPACE_ROOT,
                ),
            new RegExp(
                `Release descriptor ${invalidPath.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")} is invalid:\\n- Release descriptor must be a JSON object\\.`,
            ),
        );
    });
});
