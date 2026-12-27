import assert from "node:assert/strict";
import test from "node:test";
import { baseReadModel, planFor, suiteIds } from "../plan/plan-test-helpers.mjs";

test("release surface changes select only release-tier suites", () => {
    const changed = "configuration/environments/development/pointers.json";
    const plan = planFor(baseReadModel(), [changed]);
    assert.deepEqual(suiteIds(plan), ["release"]);
    assert.deepEqual(plan.widgetE2e, []);
    assert.deepEqual(plan.reasons, [
        `${changed} changes the release surface -> release`,
    ]);
});
