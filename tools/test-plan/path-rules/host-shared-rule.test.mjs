import assert from "node:assert/strict";
import test from "node:test";
import { baseReadModel, planFor, suiteIds } from "../plan/plan-test-helpers.mjs";

test("host and shared runtime changes select impacted and visual suites plus widget targets", () => {
    const changed = "apps/showcase/src/main.ts";
    const plan = planFor(baseReadModel(), [changed]);
    assert.deepEqual(suiteIds(plan), [
        "compositions-authoring",
        "compositions-research-workspace",
        "shell",
        "visual",
        "widget-lifecycle",
        "widgets-core-grid",
    ]);
    assert.deepEqual(
        plan.widgetE2e.map((target) => target.projectName),
        ["widgets-core-grid"],
    );
    const reason = `${changed} changes the host or shared runtime`;
    assert.deepEqual(plan.reasons, [
        `${reason} -> compositions-authoring`,
        `${reason} -> compositions-research-workspace`,
        `${reason} -> shell`,
        `${reason} -> visual`,
        `${reason} -> widget-lifecycle`,
        `${reason} -> widgets-core-grid`,
        `${reason} -> widgets-core-grid:e2e`,
    ]);
});
