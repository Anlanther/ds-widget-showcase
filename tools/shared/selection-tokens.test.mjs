import assert from "node:assert/strict";
import test from "node:test";
import {
    isAllSelectionToken,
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

test("recognizes all-token aliases case-insensitively", () => {
    assert.equal(isAllSelectionToken("all"), true);
    assert.equal(isAllSelectionToken("ALL"), true);
    assert.equal(isAllSelectionToken("*"), true);
    assert.equal(isAllSelectionToken("order-execution"), false);
});

test("empty or all-token selectors are unconstrained", () => {
    assert.equal(isSelectionUnconstrained([]), true);
    assert.equal(isSelectionUnconstrained(["ALL"]), true);
    assert.equal(isSelectionUnconstrained(["*"]), true);
    assert.equal(isSelectionUnconstrained(["order-execution"]), false);
    assert.equal(isSelectionUnconstrained(["order-execution", "*"]), true);
});
