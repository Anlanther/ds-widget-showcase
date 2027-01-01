import assert from "node:assert/strict";
import test from "node:test";
import {
    baseReadModel,
    createReadModel,
    createSuite,
    planFor,
    suiteIds,
} from "../plan/plan-test-helpers.mjs";

test("shared package changes select consumer suites or fall back to the owner suites", () => {
    const model = baseReadModel();
    const consumers = planFor(model, ["libs/widget-kit/grid/src/index.ts"]);
    assert.deepEqual(suiteIds(consumers), ["widgets-core-grid"]);
    assert.deepEqual(consumers.reasons, [
        "libs/widget-kit/grid/src/index.ts changes shared package widget-kit-grid (tests/widgets/core-grid.spec.ts) -> widgets-core-grid",
    ]);

    const owner = planFor(model, ["libs/widget-kit/empty/src/index.ts"]);
    assert.deepEqual(suiteIds(owner), ["widgets-core-grid"]);
    assert.deepEqual(owner.reasons, [
        "libs/widget-kit/empty/src/index.ts changes shared package widget-kit-empty (widgets-core-grid) -> widgets-core-grid",
    ]);
});

test("library directory changes select the owning project suites", () => {
    const changed = "libs/research-service/src/index.ts";
    const model = createReadModel({
        suites: [
            createSuite("interop", {
                owners: ["issuer-research"],
                specs: ["tests/interop/interop.spec.ts"],
            }),
        ],
        projectsByDirectory: [
            ["libs/research-service", "issuer-research"],
            ["libs/research-service-extra", "issuer-research-extra"],
        ],
    });
    const plan = planFor(model, [changed]);
    assert.deepEqual(suiteIds(plan), ["interop"]);
    assert.deepEqual(plan.reasons, [
        `${changed} changes library libs/research-service (issuer-research) -> interop`,
    ]);
});
