import assert from "node:assert/strict";
import {
    mkdtempSync,
    readFileSync,
    rmSync,
} from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { writeReleaseDescriptor } from "./publish-release-use-case.mjs";

function withTempDirectory(callback) {
    const directory = mkdtempSync(
        path.join(os.tmpdir(), "publish-release-use-case-test-"),
    );
    try {
        return callback(directory);
    } finally {
        rmSync(directory, { recursive: true, force: true });
    }
}

const DESCRIPTOR = {
    schemaVersion: 1,
    projectId: "issuer-research",
    releaseId: "issuer-research-9.9.9",
};

test("writeReleaseDescriptor writes new content and treats identical content as unchanged", () => {
    withTempDirectory((directory) => {
        const result = writeReleaseDescriptor({
            descriptor: DESCRIPTOR,
            workspaceRootPath: directory,
        });
        const targetPath = path.join(
            directory,
            "configuration",
            "releases",
            "issuer-research",
            "issuer-research-9.9.9.json",
        );
        assert.deepEqual(result, { written: true, targetPath });
        assert.equal(
            readFileSync(targetPath, "utf8"),
            `${JSON.stringify(DESCRIPTOR, null, 4)}\n`,
        );

        const second = writeReleaseDescriptor({
            descriptor: DESCRIPTOR,
            workspaceRootPath: directory,
        });
        assert.deepEqual(second, { written: false, targetPath });
    });
});

test("writeReleaseDescriptor rejects different existing content as immutable", () => {
    withTempDirectory((directory) => {
        writeReleaseDescriptor({
            descriptor: DESCRIPTOR,
            workspaceRootPath: directory,
        });
        const relativeTarget = path.join(
            "configuration",
            "releases",
            "issuer-research",
            "issuer-research-9.9.9.json",
        );
        assert.throws(
            () =>
                writeReleaseDescriptor({
                    descriptor: { ...DESCRIPTOR, schemaVersion: 2 },
                    workspaceRootPath: directory,
                }),
            (error) => {
                assert.equal(
                    error.message,
                    `Release descriptor ${relativeTarget} already exists with different content and is immutable.`,
                );
                return true;
            },
        );
    });
});
