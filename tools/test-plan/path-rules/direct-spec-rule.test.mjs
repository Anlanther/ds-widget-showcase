import assert from "node:assert/strict";
import test from "node:test";
import {
    baseReadModel,
    planFor,
    suiteIds,
} from "../plan/plan-test-helpers.mjs";

test("a known spec path selects only its own suite", () => {
    const changed = "tests/widgets/core-grid.spec.ts";
    const plan = planFor(baseReadModel(), [changed]);
    assert.deepEqual(suiteIds(plan), ["widgets-core-grid"]);
    assert.deepEqual(plan.reasons, [
        `${changed} changed directly -> widgets-core-grid`,
    ]);
});
