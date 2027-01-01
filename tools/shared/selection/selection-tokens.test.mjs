import assert from "node:assert/strict";
import test from "node:test";
import {
    isSelectionUnconstrained,
    splitSelectionTokens,
} from "./selection-tokens.mjs";

test("splits comma-separated strings and arrays into trimmed tokens", () => {
    assert.deepEqual(splitSelectionTokens(undefined), []);
    assert.deepEqual(splitSelectionTokens(null), []);
    assert.deepEqual(splitSelectionTokens(" a, b ,, "), ["a", "b"]);
    assert.deepEqual(splitSelectionTokens(["a,b", " c "]), ["a", "b", "c"]);
    assert.deepEqual(splitSelectionTokens(7), ["7"]);
    assert.deepEqual(splitSelectionTokens("Keep Case"), ["Keep Case"]);
});

test("empty or all-token selectors are unconstrained case-insensitively", () => {
    assert.equal(isSelectionUnconstrained([]), true);
    assert.equal(isSelectionUnconstrained(["all"]), true);
    assert.equal(isSelectionUnconstrained(["ALL"]), true);
    assert.equal(isSelectionUnconstrained(["*"]), true);
    assert.equal(isSelectionUnconstrained(["showcase-examples"]), false);
    assert.equal(isSelectionUnconstrained(["showcase-examples", "*"]), true);
});
