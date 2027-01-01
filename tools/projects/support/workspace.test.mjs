import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileExists, releaseFileExists } from "./workspace.mjs";

test("checks workspace files and release descriptors", () => {
    const root = mkdtempSync(path.join(os.tmpdir(), "release-paths-"));
    try {
        const releasePath = path.join(
            root,
            "configuration/releases/showcase-examples/showcase-examples-1.0.0.json",
        );
        mkdirSync(path.dirname(releasePath), { recursive: true });
        writeFileSync(releasePath, "{}");

        assert.equal(fileExists(root, "configuration/releases"), true);
        assert.equal(fileExists(root, "missing.txt"), false);
        assert.equal(fileExists(root, ""), false);
        assert.equal(
            releaseFileExists(
                root,
                "showcase-examples",
                "showcase-examples-1.0.0",
            ),
            true,
        );
        assert.equal(
            releaseFileExists(root, "showcase-examples", "missing-1.0.0"),
            false,
        );
        assert.equal(releaseFileExists(root, "", "showcase-examples-1.0.0"), false);
        assert.equal(releaseFileExists(root, "showcase-examples", ""), false);
    } finally {
        rmSync(root, { recursive: true, force: true });
    }
});
