import assert from "node:assert/strict";
import test from "node:test";
import { baseReadModel, planFor, suiteIds } from "../plan/plan-test-helpers.mjs";

test("a known spec path selects only its own suite", () => {
    const changed = "tests/compositions/research-workspace.spec.ts";
    const plan = planFor(baseReadModel(), [changed]);
    assert.deepEqual(suiteIds(plan), ["compositions-research-workspace"]);
    assert.deepEqual(plan.reasons, [
        `${changed} changed directly -> compositions-research-workspace`,
    ]);
});
