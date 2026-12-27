import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { computeDirectoryDigest } from "./registry-assets.mjs";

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
