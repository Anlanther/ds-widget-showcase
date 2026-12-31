import assert from "node:assert/strict";
import test from "node:test";
import {
    baseReadModel,
    planFor,
    suiteIds,
} from "../plan/plan-test-helpers.mjs";

test("lifecycle record changes select the owning widget project and lifecycle suite", () => {
    const model = baseReadModel();
    const known = planFor(model, ["configuration/widgets/grid.json"]);
    assert.deepEqual(suiteIds(known), [
        "widget-lifecycle",
        "widgets-core-grid",
    ]);
    assert.deepEqual(known.reasons, [
        "configuration/widgets/grid.json changes lifecycle record (widgets-core-grid) -> widgets-core-grid",
        "configuration/widgets/grid.json changes lifecycle record (tests/widgets/widget-lifecycle.spec.ts) -> widget-lifecycle",
    ]);

    const unknown = planFor(model, ["configuration/widgets/unknown.json"]);
    assert.deepEqual(suiteIds(unknown), ["widget-lifecycle"]);
    assert.deepEqual(unknown.reasons, [
        "configuration/widgets/unknown.json changes lifecycle record (tests/widgets/widget-lifecycle.spec.ts) -> widget-lifecycle",
    ]);

    const nonJson = planFor(model, ["configuration/widgets/notes.md"]);
    assert.equal(
        nonJson.reasons[0],
        "configuration/widgets/notes.md is an unknown path -> deployment",
    );
});
