import assert from "node:assert/strict";
import test from "node:test";
import { filterPlan } from "./plan-filter.mjs";

function basePlan() {
    return {
        full: false,
        changedPaths: ["apps/showcase/src/main.ts"],
        suites: [
            { suiteId: "shell" },
            { suiteId: "visual" },
        ],
        widgetE2e: [
            { projectName: "widgets-core-grid" },
            { projectName: "widgets-core-chart" },
        ],
        reasons: ["apps/showcase/src/main.ts changes the host or shared runtime -> shell"],
    };
}

test("filterPlan returns the plan unchanged without a filter or with all", () => {
    const plan = basePlan();
    assert.equal(filterPlan(plan, null), plan);
    assert.equal(filterPlan(plan, []), plan);
    assert.equal(filterPlan(plan, ["all"]), plan);
});

test("filterPlan keeps matching suites and widget targets and records the filter reason", () => {
    const plan = filterPlan(basePlan(), ["visual", "widgets-core-grid"]);
    assert.deepEqual(plan.suites, [{ suiteId: "visual" }]);
    assert.deepEqual(plan.widgetE2e, [{ projectName: "widgets-core-grid" }]);
    assert.deepEqual(plan.changedPaths, ["apps/showcase/src/main.ts"]);
    assert.deepEqual(plan.reasons, [
        "apps/showcase/src/main.ts changes the host or shared runtime -> shell",
        "explicit suite filter: visual, widgets-core-grid",
    ]);
});
