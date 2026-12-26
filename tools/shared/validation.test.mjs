import assert from "node:assert/strict";
import test from "node:test";
import {
    hasProject,
    isNonEmptyString,
    isNonNegativeInteger,
    isPositiveInteger,
    isRecord,
} from "./validation.mjs";

test("isRecord accepts plain objects only", () => {
    assert.equal(isRecord({}), true);
    assert.equal(isRecord(Object.create(null)), true);
    assert.equal(isRecord([]), false);
    assert.equal(isRecord(null), false);
    assert.equal(isRecord("text"), false);
});

test("string guards reject blank and non-string values", () => {
    assert.equal(isNonEmptyString("value"), true);
    assert.equal(isNonEmptyString("  value  "), true);
    assert.equal(isNonEmptyString("   "), false);
    assert.equal(isNonEmptyString(""), false);
    assert.equal(isNonEmptyString(null), false);
    assert.equal(isNonEmptyString(7), false);
});

test("integer guards enforce bounds and integral values", () => {
    assert.equal(isNonNegativeInteger(0), true);
    assert.equal(isNonNegativeInteger(3), true);
    assert.equal(isNonNegativeInteger(-1), false);
    assert.equal(isNonNegativeInteger(1.5), false);
    assert.equal(isNonNegativeInteger("1"), false);
    assert.equal(isPositiveInteger(1), true);
    assert.equal(isPositiveInteger(0), false);
    assert.equal(isPositiveInteger(2.5), false);
});

test("hasProject supports maps and object registries", () => {
    const map = new Map([["alpha", {}]]);
    assert.equal(hasProject(map, "alpha"), true);
    assert.equal(hasProject(map, "beta"), false);
    const registry = { alpha: {} };
    assert.equal(hasProject(registry, "alpha"), true);
    assert.equal(hasProject(registry, "beta"), false);
    assert.equal(hasProject(Object.create(null), "toString"), false);
    assert.equal(hasProject(null, "alpha"), false);
});
