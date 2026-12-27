import assert from "node:assert/strict";
import test from "node:test";
import { baseReadModel, planFor, suiteIds } from "../plan/plan-test-helpers.mjs";

test("composition changes select the owner, referenced widgets, workflow specs and pilot suite", () => {
    const changed = "configuration/apps/client-reporting/composition.json";
    const plan = planFor(baseReadModel(), [changed]);
    assert.deepEqual(suiteIds(plan), [
        "compositions-authoring",
        "compositions-research-workspace",
        "widgets-core-grid",
    ]);
    const reason = `${changed} changes composition configuration/apps/client-reporting`;
    assert.deepEqual(plan.reasons, [
        `${reason} (client-reporting) -> compositions-authoring`,
        `${reason} (widgets-core-grid) -> widgets-core-grid`,
        `${reason} (issuer-research) -> compositions-research-workspace`,
        `${reason} (tests/compositions/workflow-expansion.spec.ts) -> compositions-authoring`,
        `${reason} (tests/compositions/composition-authoring.spec.ts) -> compositions-authoring`,
        `${reason} (tests/compositions/research-workspace.spec.ts) -> compositions-research-workspace`,
    ]);
});

test("non-pilot compositions skip the research workspace suite and unknown widget types", () => {
    const changed = "configuration/apps/unregistered/file.ts";
    const plan = planFor(baseReadModel(), [changed]);
    assert.deepEqual(suiteIds(plan), [
        "compositions-authoring",
        "widgets-core-grid",
    ]);
    const reason = `${changed} changes composition configuration/apps/unregistered`;
    assert.deepEqual(plan.reasons, [
        `${reason} (widgets-core-grid) -> widgets-core-grid`,
        `${reason} (tests/compositions/workflow-expansion.spec.ts) -> compositions-authoring`,
        `${reason} (tests/compositions/composition-authoring.spec.ts) -> compositions-authoring`,
    ]);
});
