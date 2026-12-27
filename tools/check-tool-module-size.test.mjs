import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import {
    OVERSIZED_MODULE_ALLOWLIST,
    RUNTIME_MODULE_LINE_CEILING,
    countLines,
    findOversizedRuntimeModules,
} from "./check-tool-module-size.mjs";

const workspaceRoot = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    "..",
);

function writeFixture(root, relativePath, content) {
    const filePath = path.join(root, relativePath);
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    fs.writeFileSync(filePath, content, "utf8");
}

function withFixture(callback) {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), "module-size-"));
    try {
        callback(root);
    } finally {
        fs.rmSync(root, { recursive: true, force: true });
    }
}

test("countLines counts newline-terminated lines", () => {
    assert.equal(countLines(""), 0);
    assert.equal(countLines("one\n"), 1);
    assert.equal(countLines("one\ntwo\n"), 2);
    assert.equal(countLines("one\ntwo"), 2);
});

test("reports runtime modules above the ceiling in descending size order", () => {
    withFixture((root) => {
        writeFixture(root, "tools/pkg/small.mjs", "a\n");
        writeFixture(root, "tools/pkg/large.mjs", "a\n".repeat(6));
        writeFixture(root, "tools/pkg/huge.mjs", "a\n".repeat(8));
        writeFixture(root, "tools/pkg/large.test.mjs", "a\n".repeat(20));
        writeFixture(
            root,
            "tools/pkg/node_modules/skipped.mjs",
            "a\n".repeat(20),
        );
        assert.deepEqual(findOversizedRuntimeModules(root, { ceiling: 5 }), [
            { file: "tools/pkg/huge.mjs", lines: 8 },
            { file: "tools/pkg/large.mjs", lines: 6 },
        ]);
    });
});

test("allowlist exempts named modules", () => {
    withFixture((root) => {
        writeFixture(root, "tools/pkg/known.mjs", "a\n".repeat(8));
        writeFixture(root, "tools/pkg/new.mjs", "a\n".repeat(7));
        assert.deepEqual(
            findOversizedRuntimeModules(root, {
                ceiling: 5,
                allowlist: ["tools/pkg/known.mjs"],
            }),
            [{ file: "tools/pkg/new.mjs", lines: 7 }],
        );
    });
});

test("runtime tool modules stay within the line ceiling", () => {
    assert.deepEqual(
        findOversizedRuntimeModules(workspaceRoot, {
            ceiling: RUNTIME_MODULE_LINE_CEILING,
            allowlist: OVERSIZED_MODULE_ALLOWLIST,
        }),
        [],
    );
});
