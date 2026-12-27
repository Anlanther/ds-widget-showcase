import assert from "node:assert/strict";
import test from "node:test";
import { baseReadModel, planFor } from "../plan/plan-test-helpers.mjs";

test("documentation changes select no suites and keep the normalized path in reasons", () => {
    const plan = planFor(baseReadModel(), [
        "./docs/testing.md",
        "README.md",
        "tests/notes.md",
    ]);
    assert.deepEqual(plan.suites, []);
    assert.deepEqual(plan.widgetE2e, []);
    assert.deepEqual(plan.reasons, [
        "docs/testing.md -> documentation only",
        "README.md -> documentation only",
        "tests/notes.md -> documentation only",
    ]);
    assert.deepEqual(plan.changedPaths, [
        "./docs/testing.md",
        "README.md",
        "tests/notes.md",
    ]);
});
