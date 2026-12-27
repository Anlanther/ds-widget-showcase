import assert from "node:assert/strict";
import test from "node:test";
import { resolvePlan } from "./plan-resolver.mjs";
import { baseReadModel, planFor, suiteIds } from "./plan-test-helpers.mjs";

test("full runs select every suite and widget target with full-run reasons", () => {
    const model = baseReadModel();
    const plan = resolvePlan(model, { changedPaths: [], full: true });
    assert.equal(plan.full, true);
    assert.deepEqual(plan.changedPaths, []);
    assert.deepEqual(suiteIds(plan), [
        "compositions-authoring",
        "compositions-research-workspace",
        "deployment",
        "release",
        "shell",
        "storybook",
        "visual",
        "widget-lifecycle",
        "widgets-core-grid",
    ]);
    assert.deepEqual(
        plan.widgetE2e.map((target) => target.projectName),
        ["widgets-core-grid"],
    );
    assert.equal(
        plan.reasons[0],
        "full run requested -> compositions-authoring",
    );
    assert.ok(
        plan.reasons.includes("full run requested -> widgets-core-grid:e2e"),
    );
});

test("an empty change set reports no changed paths", () => {
    const plan = resolvePlan(baseReadModel(), { changedPaths: [] });
    assert.equal(plan.full, false);
    assert.deepEqual(plan.suites, []);
    assert.deepEqual(plan.widgetE2e, []);
    assert.deepEqual(plan.reasons, ["no changed paths"]);
});

test("known composition and widget paths take precedence over later rules", () => {
    const model = baseReadModel();
    const plan = planFor(model, [
        "configuration/apps/empty/composition.json",
        "libs/widget-kit/grid/src/index.ts",
    ]);
    assert.deepEqual(suiteIds(plan), [
        "compositions-authoring",
        "shell",
        "widgets-core-grid",
    ]);
    assert.ok(
        plan.reasons.includes(
            "configuration/apps/empty/composition.json changes composition configuration/apps/empty (showcase) -> shell",
        ),
    );
    assert.ok(
        plan.reasons.includes(
            "libs/widget-kit/grid/src/index.ts changes shared package widget-kit-grid (tests/widgets/core-grid.spec.ts) -> widgets-core-grid",
        ),
    );
});
