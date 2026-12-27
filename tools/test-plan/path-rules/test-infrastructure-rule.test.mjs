import assert from "node:assert/strict";
import test from "node:test";
import { resolvePlan } from "../plan/plan-resolver.mjs";
import { baseReadModel, planFor, suiteIds } from "../plan/plan-test-helpers.mjs";

test("shared test and CI infrastructure changes select the full set", () => {
    const model = baseReadModel();
    const all = resolvePlan(model, { full: true });
    for (const changed of [
        "tests/pages/workspace-page.ts",
        "tests/fixtures/workspace.json",
        "tests/models/plan.ts",
        "tests/utils/reset-state.mjs",
        "playwright.config.ts",
        ".github/workflows/ci.yml",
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
