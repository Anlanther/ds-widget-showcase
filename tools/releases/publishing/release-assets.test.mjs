import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import {
    computeDirectoryDigest,
    verifyPublishedAssets,
} from "./release-assets.mjs";

test("asset digests are deterministic and change with content", () => {
    const root = mkdtempSync(path.join(os.tmpdir(), "widget-assets-"));
    try {
        mkdirSync(path.join(root, "assets"), { recursive: true });
        writeFileSync(path.join(root, "assets", "remoteEntry.js"), "one");
        writeFileSync(path.join(root, "assets", "chunk.js"), "chunk");
        const first = computeDirectoryDigest(path.join(root, "assets"));
        assert.match(first, /^sha256:[a-f0-9]{64}$/);
        assert.equal(first, computeDirectoryDigest(path.join(root, "assets")));
        writeFileSync(path.join(root, "assets", "chunk.js"), "changed");
        assert.notEqual(
            first,
            computeDirectoryDigest(path.join(root, "assets")),
        );
    } finally {
        rmSync(root, { recursive: true, force: true });
    }
});

test("published asset verification reports missing and mismatched directories", () => {
    const root = mkdtempSync(path.join(os.tmpdir(), "widget-registry-"));
    try {
        const registryRootPath = path.join(root, "registry");
        const widget = {
            projectId: "issuer-research",
            widgetType: "credit-ratings",
            version: "1.0.0",
        };
        const missing = verifyPublishedAssets({
            descriptor: {
                widgets: [
                    { ...widget, digest: `sha256:${"0".repeat(64)}` },
                ],
            },
            registryRootPath,
        });
        assert.equal(missing.length, 1);
        assert.match(missing[0], /are missing at /);

        const directory = path.join(
            registryRootPath,
            "widgets",
            widget.projectId,
            widget.widgetType,
            widget.version,
        );
        mkdirSync(directory, { recursive: true });
        writeFileSync(path.join(directory, "remoteEntry.js"), "content");
        const digest = computeDirectoryDigest(directory);
        assert.deepEqual(
            verifyPublishedAssets({
                descriptor: { widgets: [{ ...widget, digest }] },
                registryRootPath,
            }),
            [],
        );
        const mismatch = verifyPublishedAssets({
            descriptor: {
                widgets: [{ ...widget, digest: `sha256:${"0".repeat(64)}` }],
            },
            registryRootPath,
        });
        assert.equal(mismatch.length, 1);
        assert.match(mismatch[0], /have digest sha256:/);
    } finally {
        rmSync(root, { recursive: true, force: true });
    }
});
