import assert from "node:assert/strict";
import path from "node:path";
import test from "node:test";
import {
    compareText,
    escapeMarkdownCell,
    toPosixPath,
    uniqueSorted,
} from "./text.mjs";

test("compareText orders strings lexicographically", () => {
    assert.equal(compareText("alpha", "beta"), -1);
    assert.equal(compareText("beta", "alpha"), 1);
    assert.equal(compareText("alpha", "alpha"), 0);
});

test("uniqueSorted deduplicates and sorts values", () => {
    assert.deepEqual(uniqueSorted(["beta", "alpha", "beta"]), [
        "alpha",
        "beta",
    ]);
    assert.deepEqual(uniqueSorted([]), []);
});

test("toPosixPath converts native separators to forward slashes", () => {
    assert.equal(toPosixPath(path.join("apps", "widgets", "grid")), "apps/widgets/grid");
    assert.equal(toPosixPath("plain"), "plain");
});

test("escapeMarkdownCell escapes pipe characters", () => {
    assert.equal(escapeMarkdownCell("a|b"), "a\\|b");
    assert.equal(escapeMarkdownCell(7), "7");
});
