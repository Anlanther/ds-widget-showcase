import assert from "node:assert/strict";
import test from "node:test";
import { baseReadModel, planFor, suiteIds } from "../plan/plan-test-helpers.mjs";

test("widget directory changes select owning project suites and the local e2e target", () => {
    const changed = "apps/widgets/core/data-display/core-grid/src/index.ts";
    const plan = planFor(baseReadModel(), [changed]);
    assert.deepEqual(suiteIds(plan), ["widgets-core-grid"]);
    assert.deepEqual(
        plan.widgetE2e.map((target) => target.projectName),
        ["widgets-core-grid"],
    );
    const reason = `${changed} changes widget apps/widgets/core/data-display/core-grid`;
    assert.deepEqual(plan.reasons, [
        `${reason} (widgets-core-grid) -> widgets-core-grid`,
        `${reason} -> widgets-core-grid:e2e`,
    ]);
});
