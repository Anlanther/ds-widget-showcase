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
    const changed = "libs/order-service/src/index.ts";
    const model = createReadModel({
        suites: [
            createSuite("examples-trading-execution", {
                owners: ["order-execution"],
                specs: ["tests/examples/trading.spec.ts"],
            }),
        ],
        projectsByDirectory: [
            ["libs/order-service", "order-execution"],
            ["libs/order-service-extra", "order-execution-extra"],
        ],
    });
    const plan = planFor(model, [changed]);
    assert.deepEqual(suiteIds(plan), ["examples-trading-execution"]);
    assert.deepEqual(plan.reasons, [
        `${changed} changes library libs/order-service (order-execution) -> examples-trading-execution`,
    ]);
});
