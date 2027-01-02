import assert from "node:assert/strict";
import {
    mkdirSync,
    mkdtempSync,
    readFileSync,
    rmSync,
    writeFileSync,
} from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import {
    descriptorFromBuild,
    loadReleaseDescriptor,
    parseReleaseEvidence,
    writeReleaseDescriptor,
} from "./descriptor.mjs";
import { loadReleaseConfigurationOrThrow } from "../records/configuration.mjs";
import { computeDirectoryDigest } from "./release-assets.mjs";

const WORKSPACE_ROOT = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    "../../..",
);
const COMMIT = "0123456789abcdef0123456789abcdef01234567";
const EVIDENCE = [
    "tests/shell/workbench-layout.spec.ts|npm run test:visual -- tests/shell/workbench-layout.spec.ts",
    "tests/shell/admin-tabs.spec.ts|npm run test:visual -- tests/shell/admin-tabs.spec.ts",
    "tests/interop/interop.spec.ts|npm run test:visual -- tests/interop/interop.spec.ts",
    "tests/widgets/widget-state.spec.ts|npm run test:visual -- tests/widgets/widget-state.spec.ts",
];
const DESCRIPTOR = {
    schemaVersion: 1,
    projectId: "showcase-examples",
    releaseId: "showcase-examples-9.9.9",
};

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

function createBuildRoot(directory, configuration) {
    const buildRoot = path.join(directory, "build");
    for (const widget of configuration.inventory.widgets.filter(
        (candidate) => candidate.projectId === "showcase-examples",
    )) {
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

test("writeReleaseDescriptor writes, reuses and rejects immutable content", () => {
    withTempDirectory((directory) => {
        const targetPath = path.join(
            directory,
            "configuration/releases/showcase-examples/showcase-examples-9.9.9.json",
        );
        assert.deepEqual(
            writeReleaseDescriptor({
                descriptor: DESCRIPTOR,
                workspaceRootPath: directory,
            }),
            { written: true, targetPath },
        );
        assert.deepEqual(
            writeReleaseDescriptor({
                descriptor: DESCRIPTOR,
                workspaceRootPath: directory,
            }),
            { written: false, targetPath },
        );
        assert.throws(
            () =>
                writeReleaseDescriptor({
                    descriptor: { ...DESCRIPTOR, schemaVersion: 2 },
                    workspaceRootPath: directory,
                }),
            /already exists with different content and is immutable\./,
        );
    });
});

test("parseReleaseEvidence trims entries and rejects malformed or missing evidence", () => {
    assert.deepEqual(parseReleaseEvidence([" tests/a.spec.ts | npm run a "]), [
        { suite: "tests/a.spec.ts", command: "npm run a", status: "passed" },
    ]);
    assert.deepEqual(parseReleaseEvidence([]), []);
    assert.throws(
        () => parseReleaseEvidence(["tests/a.spec.ts"], undefined),
        /must use the format <suite>\|<command>\./,
    );
    assert.throws(
        () =>
            parseReleaseEvidence([], {
                e2eSuites: [{ integration: true, specs: ["tests/a.spec.ts"] }],
            }),
        /registered integration suites: tests\/a\.spec\.ts\./,
    );
});

test("descriptorFromBuild builds a descriptor and rejects invalid projects", () => {
    assert.throws(
        () =>
            descriptorFromBuild({
                projectId: "showcase-examples",
                version: "9.9.9",
                releaseId: "showcase-examples-9.9.9",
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
        /Unknown project "showcase-examples"\./,
    );
    withTempDirectory((directory) => {
        const configuration = loadReleaseConfigurationOrThrow(WORKSPACE_ROOT);
        const buildRoot = createBuildRoot(directory, configuration);
        const descriptor = descriptorFromBuild({
            projectId: "showcase-examples",
            version: "9.9.9",
            releaseId: "showcase-examples-9.9.9",
            commit: COMMIT,
            evidence: EVIDENCE,
            context: configuration,
            workspaceRootPath: WORKSPACE_ROOT,
            buildRootPath: buildRoot,
        });
        assert.equal(descriptor.projectId, "showcase-examples");
        assert.equal(descriptor.widgets.length, 11);
        const creditRatings = descriptor.widgets.find(
            (widget) => widget.widgetType === "chart-demo",
        );
        assert.equal(
            creditRatings.digest,
            computeDirectoryDigest(
                path.join(buildRoot, "chart-demo", "browser"),
            ),
        );
        assert.equal(
            loadReleaseDescriptor(
                {
                    descriptor:
                        "configuration/releases/showcase-examples/showcase-examples-1.2.0.json",
                },
                configuration,
                WORKSPACE_ROOT,
            ).releaseId,
            "showcase-examples-1.2.0",
        );
        assert.throws(
            () =>
                loadReleaseDescriptor(
                    { project: "showcase-examples" },
                    configuration,
                    WORKSPACE_ROOT,
                ),
            /Provide --descriptor <path> or both --project <id> and --version <semver>\./,
        );
        assert.equal(
            loadReleaseDescriptor(
                {
                    project: "showcase-examples",
                    version: "9.9.9",
                    releaseId: null,
                    commit: COMMIT,
                    evidence: EVIDENCE,
                    buildRoot,
                },
                configuration,
                WORKSPACE_ROOT,
            ).releaseId,
            "showcase-examples-9.9.9",
        );
        assert.equal(
            readFileSync(
                path.join(directory, "build/chart-demo/browser/remoteEntry.js"),
                "utf8",
            ),
            "// chart-demo\n",
        );
        const invalidPath = path.join(directory, "invalid.json");
        writeFileSync(invalidPath, "[]");
        assert.throws(
            () =>
                loadReleaseDescriptor(
                    { descriptor: invalidPath },
                    configuration,
                    WORKSPACE_ROOT,
                ),
            /Release descriptor must be a JSON object\./,
        );
    });
});
