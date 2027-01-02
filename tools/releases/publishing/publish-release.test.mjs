import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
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
import { parseReleaseArguments } from "../publish-release.mjs";
import { computeDirectoryDigest } from "./release-assets.mjs";

const SCRIPT_PATH = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    "../publish-release.mjs",
);
const WORKSPACE_ROOT = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    "../../..",
);
const FIXTURE_DESCRIPTOR_PATH = path.join(
    WORKSPACE_ROOT,
    "configuration/releases/showcase-examples/showcase-examples-1.2.0.json",
);

function runCli(args) {
    return spawnSync(process.execPath, [SCRIPT_PATH, ...args], {
        cwd: WORKSPACE_ROOT,
        encoding: "utf8",
    });
}

function withTempDirectory(callback) {
    const directory = mkdtempSync(
        path.join(os.tmpdir(), "publish-release-test-"),
    );
    try {
        return callback(directory);
    } finally {
        rmSync(directory, { recursive: true, force: true });
    }
}

function prepareRelease(directory) {
    const version = "9.9.9";
    const baseDescriptor = JSON.parse(
        readFileSync(FIXTURE_DESCRIPTOR_PATH, "utf8"),
    );
    const buildRoot = path.join(directory, "build");
    for (const widgetType of ["config-chart", "config-grid"]) {
        const sourceDirectory = path.join(buildRoot, widgetType, "browser");
        mkdirSync(sourceDirectory, { recursive: true });
        writeFileSync(
            path.join(sourceDirectory, "remoteEntry.js"),
            `// ${widgetType} ${version}\n`,
        );
    }
    const widgets = baseDescriptor.widgets.map((widget) => {
        const sourceDirectory = path.join(
            buildRoot,
            widget.widgetType,
            "browser",
        );
        mkdirSync(sourceDirectory, { recursive: true });
        writeFileSync(
            path.join(sourceDirectory, "remoteEntry.js"),
            `// ${widget.widgetType} ${version}\n`,
        );
        return {
            ...widget,
            version,
            remoteEntry: `http://localhost:4300/releases/widgets/showcase-examples/${widget.widgetType}/${version}/remoteEntry.js`,
            digest: computeDirectoryDigest(sourceDirectory),
        };
    });
    const descriptorPath = path.join(
        directory,
        `showcase-examples-${version}.json`,
    );
    writeFileSync(
        descriptorPath,
        JSON.stringify(
            {
                ...baseDescriptor,
                releaseId: `showcase-examples-${version}`,
                widgets,
            },
            null,
            4,
        ),
    );
    return {
        buildRoot,
        descriptorPath,
        registryRoot: path.join(directory, "registry"),
    };
}

test("parseReleaseArguments parses options and rejects bad input", () => {
    assert.deepEqual(parseReleaseArguments([]), {
        descriptor: null,
        project: null,
        version: null,
        releaseId: null,
        commit: null,
        evidence: [],
        writeDescriptor: false,
        registryRoot: null,
        buildRoot: null,
    });
    assert.deepEqual(
        parseReleaseArguments([
            "--descriptor",
            "x.json",
            "--release-id",
            "custom-1.0.0",
            "--write-descriptor",
            "--registry-root",
            "tmp/registry",
        ]),
        {
            descriptor: "x.json",
            project: null,
            version: null,
            releaseId: "custom-1.0.0",
            commit: null,
            evidence: [],
            writeDescriptor: true,
            registryRoot: "tmp/registry",
            buildRoot: null,
        },
    );
    assert.deepEqual(
        parseReleaseArguments([
            "--evidence",
            "a|cmd",
            "--evidence",
            "b|cmd --arg=1",
        ]).evidence,
        ["a|cmd", "b|cmd --arg=1"],
    );
    assert.equal(parseReleaseArguments(["--descriptor"]).descriptor, undefined);
    for (const args of [["--descriptor=x.json"], ["--bogus"], ["positional"]]) {
        assert.throws(() => parseReleaseArguments(args), /Unknown argument /);
    }
});

test("publish-release rejects bad arguments and incomplete descriptors", () => {
    for (const [args, pattern] of [
        [["--bogus"], /Unknown argument "--bogus"\./],
        [["--descriptor=x.json"], /Unknown argument "--descriptor=x\.json"\./],
        [
            ["--descriptor"],
            /Provide --descriptor <path> or both --project <id> and --version <semver>\./,
        ],
    ]) {
        const result = runCli(args);
        assert.notEqual(result.status, 0);
        assert.match(result.stderr, pattern);
    }
});

test("publish-release publishes, reuses, builds descriptors and reports failures", () => {
    withTempDirectory((directory) => {
        const release = prepareRelease(directory);
        const publishArgs = [
            "--descriptor",
            release.descriptorPath,
            "--build-root",
            release.buildRoot,
            "--registry-root",
            release.registryRoot,
        ];
        const first = runCli(publishArgs);
        assert.equal(first.status, 0, first.stderr);
        assert.match(
            first.stdout,
            /\[releases\] Published chart-demo@9\.9\.9 at /,
        );
        const second = runCli(publishArgs);
        assert.equal(second.status, 0, second.stderr);
        assert.match(
            second.stdout,
            /\[releases\] Reused chart-demo@9\.9\.9 at /,
        );
        const built = runCli([
            "--project",
            "showcase-examples",
            "--version",
            "9.9.9",
            "--commit",
            "0123456789abcdef0123456789abcdef01234567",
            "--evidence",
            "tests/shell/workbench-layout.spec.ts|npm run test:visual -- tests/shell/workbench-layout.spec.ts",
            "--evidence",
            "tests/shell/admin-tabs.spec.ts|npm run test:visual -- tests/shell/admin-tabs.spec.ts",
            "--evidence",
            "tests/interop/interop.spec.ts|npm run test:visual -- tests/interop/interop.spec.ts",
            "--evidence",
            "tests/widgets/widget-state.spec.ts|npm run test:visual -- tests/widgets/widget-state.spec.ts",
            "--build-root",
            release.buildRoot,
            "--registry-root",
            path.join(directory, "registry-built"),
        ]);
        assert.equal(built.status, 0, built.stderr);
        assert.match(
            built.stdout,
            /\[releases\] Published grid-demo@9\.9\.9 at /,
        );
        const failed = runCli([
            "--descriptor",
            release.descriptorPath,
            "--build-root",
            path.join(directory, "missing-build"),
            "--registry-root",
            release.registryRoot,
        ]);
        assert.equal(failed.status, 1);
        assert.match(
            failed.stderr,
            /\[releases\] Publishing immutable assets failed:/,
        );
        assert.ok(
            failed.stderr.includes(
                'Built widget assets for "chart-demo" are missing at ',
            ),
        );
    });
});
