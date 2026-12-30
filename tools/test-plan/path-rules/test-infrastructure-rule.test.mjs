import assert from "node:assert/strict";
import test from "node:test";
import { resolvePlan } from "../plan/plan-resolver.mjs";
import {
    baseReadModel,
    planFor,
    suiteIds,
} from "../plan/plan-test-helpers.mjs";

test("shared test infrastructure changes select the full set", () => {
    const model = baseReadModel();
    const all = resolvePlan(model, { full: true });
    for (const changed of [
        "tests/pages/workspace-page.ts",
        "tests/fixtures/workspace.json",
        "tests/models/plan.ts",
        "tests/utils/reset-state.mjs",
        "playwright.config.ts",
    ]) {
        const plan = planFor(model, [changed]);
        assert.deepEqual(suiteIds(plan), suiteIds(all), changed);
        assert.deepEqual(plan.widgetE2e, all.widgetE2e, changed);
        assert.ok(
            plan.reasons.includes(
                `${changed} changes shared test or CI infrastructure -> shell`,
            ),
            changed,
        );
    }
});

test("workflow-only changes select no suites and can be opted into with a full run", () => {
    const plan = planFor(baseReadModel(), [".github/workflows/ci.yml"]);
    assert.deepEqual(suiteIds(plan), []);
    assert.deepEqual(plan.widgetE2e, []);
    assert.deepEqual(plan.reasons, [
        ".github/workflows/ci.yml -> workflow only",
    ]);
});
