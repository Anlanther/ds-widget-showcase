import assert from "node:assert/strict";
import test from "node:test";
import { resolvePlan } from "../plan/plan-resolver.mjs";
import { baseReadModel, planFor, suiteIds } from "../plan/plan-test-helpers.mjs";

test("global workspace configuration changes select the full set", () => {
    const model = baseReadModel();
    const all = resolvePlan(model, { full: true });
    for (const changed of [
        "configuration/ports/ports.json",
        "configuration/projects/issuer-research.json",
        "configuration/domains/core.json",
        "apps/showcase/public/module-federation.manifest.json",
    ]) {
        const plan = planFor(model, [changed]);
        assert.deepEqual(suiteIds(plan), suiteIds(all), changed);
        assert.ok(
            plan.reasons.includes(
                `${changed} changes global workspace identity or inventory -> shell`,
            ),
            changed,
        );
    }
});
