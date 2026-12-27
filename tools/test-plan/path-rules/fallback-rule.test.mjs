import assert from "node:assert/strict";
import test from "node:test";
import { resolvePlan } from "../plan/plan-resolver.mjs";
import { baseReadModel, planFor, suiteIds } from "../plan/plan-test-helpers.mjs";

test("unclassified test paths, app configuration and unknown paths fail closed to the full set", () => {
    const model = baseReadModel();
    const all = resolvePlan(model, { full: true });
    const cases = [
        [
            "tests/custom/extra.spec.ts",
            "tests/custom/extra.spec.ts is an unclassified test path",
        ],
        [
            "configuration/apps/unknown/readme.json",
            "configuration/apps/unknown/readme.json changes app configuration",
        ],
        [
            "some/unclassified/file.ts",
            "some/unclassified/file.ts is an unknown path",
        ],
    ];
    for (const [changed, reason] of cases) {
        const plan = planFor(model, [changed]);
        assert.deepEqual(suiteIds(plan), suiteIds(all), changed);
        assert.deepEqual(plan.widgetE2e, all.widgetE2e, changed);
        assert.ok(plan.reasons.includes(`${reason} -> shell`), changed);
        assert.equal(
            plan.reasons.length,
            all.suites.length + all.widgetE2e.length,
            changed,
        );
    }
});
