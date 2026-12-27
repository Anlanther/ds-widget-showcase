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
import { computeDirectoryDigest } from "./registry-assets.mjs";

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
    "configuration/releases/issuer-research/issuer-research-1.2.0.json",
);

function runCli(args) {
    return spawnSync(process.execPath, [SCRIPT_PATH, ...args], {
        cwd: WORKSPACE_ROOT,
        encoding: "utf8",
    });
}

function assertCliError(result, pattern) {
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, pattern);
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
    const releaseId = `issuer-research-${version}`;
    const baseDescriptor = JSON.parse(
        readFileSync(FIXTURE_DESCRIPTOR_PATH, "utf8"),
    );
    const buildRoot = path.join(directory, "build");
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
            remoteEntry: `http://localhost:4300/releases/widgets/issuer-research/${widget.widgetType}/${version}/remoteEntry.js`,
            digest: computeDirectoryDigest(sourceDirectory),
        };
    });
    const descriptor = { ...baseDescriptor, releaseId, widgets };
    const descriptorPath = path.join(directory, `${releaseId}.json`);
    writeFileSync(descriptorPath, JSON.stringify(descriptor, null, 4));
    return {
        releaseId,
        buildRoot,
        descriptorPath,
        registryRoot: path.join(directory, "registry"),
    };
}

test("publish-release rejects unknown, positional and inline arguments", () => {
    assertCliError(runCli(["--bogus"]), /Unknown argument "--bogus"\./);
    assertCliError(runCli(["positional"]), /Unknown argument "positional"\./);
    assertCliError(
        runCli(["--descriptor=configuration/releases/x.json"]),
        /Unknown argument "--descriptor=configuration\/releases\/x\.json"\./,
    );
});

test("publish-release allows missing option values and reports descriptor validation", () => {
    assertCliError(
        runCli(["--descriptor"]),
        /Provide --descriptor <path> or both --project <id> and --version <semver>\./,
    );
    assertCliError(
        runCli(["--project", "issuer-research"]),
        /Provide --descriptor <path> or both --project <id> and --version <semver>\./,
    );
});

test("publish-release publishes prepared assets, reuses them and verifies digests", () => {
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
            /\[releases\] Published credit-ratings@9\.9\.9 at /,
        );
        assert.match(
            first.stdout,
            /\[releases\] Published security-search@9\.9\.9 at /,
        );

        const second = runCli(publishArgs);
        assert.equal(second.status, 0, second.stderr);
        assert.match(
            second.stdout,
            /\[releases\] Reused credit-ratings@9\.9\.9 at /,
        );
        assert.match(
            second.stdout,
            /\[releases\] Reused security-search@9\.9\.9 at /,
        );

        const verify = runCli([
            "--descriptor",
            release.descriptorPath,
            "--registry-root",
            release.registryRoot,
            "--verify-only",
        ]);
        assert.equal(verify.status, 0, verify.stderr);
        assert.equal(
            verify.stdout,
            `[releases] Verified immutable assets for issuer-research release ${release.releaseId}.\n`,
        );
    });
});

test("publish-release builds a descriptor from project metadata", () => {
    withTempDirectory((directory) => {
        const release = prepareRelease(directory);
        const result = runCli([
            "--project",
            "issuer-research",
            "--version",
            "9.9.9",
            "--commit",
            "0123456789abcdef0123456789abcdef01234567",
            "--evidence",
            "tests/compositions/research-workspace.spec.ts|npm run test:visual -- tests/compositions/research-workspace.spec.ts",
            "--build-root",
            release.buildRoot,
            "--registry-root",
            release.registryRoot,
        ]);
        assert.equal(result.status, 0, result.stderr);
        assert.match(
            result.stdout,
            /\[releases\] Published credit-ratings@9\.9\.9 at /,
        );
        assert.match(
            result.stdout,
            /\[releases\] Published security-search@9\.9\.9 at /,
        );
    });
});

test("publish-release reports verification and publish failures with exit code 1", () => {
    withTempDirectory((directory) => {
        const release = prepareRelease(directory);
        const verify = runCli([
            "--descriptor",
            release.descriptorPath,
            "--registry-root",
            release.registryRoot,
            "--verify-only",
        ]);
        assert.equal(verify.status, 1);
        assert.match(
            verify.stderr,
            /\[releases\] Published asset verification failed:/,
        );
        assert.ok(
            verify.stderr.includes(
                "  - Published assets for credit-ratings@9.9.9 are missing at ",
            ),
        );
        assert.ok(
            verify.stderr.includes(
                "  - Published assets for security-search@9.9.9 are missing at ",
            ),
        );

        const publish = runCli([
            "--descriptor",
            release.descriptorPath,
            "--build-root",
            path.join(directory, "missing-build"),
            "--registry-root",
            release.registryRoot,
        ]);
        assert.equal(publish.status, 1);
        assert.match(
            publish.stderr,
            /\[releases\] Publishing immutable assets failed:/,
        );
        assert.ok(
            publish.stderr.includes(
                '  - Built widget assets for "credit-ratings" are missing at ',
            ),
        );
        assert.ok(
            publish.stderr.includes(
                '  - Built widget assets for "security-search" are missing at ',
            ),
        );
    });
});
