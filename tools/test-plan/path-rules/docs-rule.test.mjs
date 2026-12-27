import assert from "node:assert/strict";
import test from "node:test";
import { baseReadModel, planFor } from "../plan/plan-test-helpers.mjs";

test("documentation changes select no suites and keep the normalized path in reasons", () => {
    const plan = planFor(baseReadModel(), [
        "./docs/testing.md",
        "README.md",
        "tests/notes.md",
        "configuration/docs/app-categories.md",
    ]);
    assert.deepEqual(plan.suites, []);
    assert.deepEqual(plan.widgetE2e, []);
    assert.deepEqual(plan.reasons, [
        "docs/testing.md -> documentation only",
        "README.md -> documentation only",
        "tests/notes.md -> documentation only",
        "configuration/docs/app-categories.md -> documentation only",
    ]);
    assert.deepEqual(plan.changedPaths, [
        "./docs/testing.md",
        "README.md",
        "tests/notes.md",
        "configuration/docs/app-categories.md",
    ]);
});

test("configuration documentation directories are documentation only while JSON keeps its rule", () => {
    const docsPlan = planFor(baseReadModel(), [
        "configuration/docs/widget-release-model.md",
        "configuration/apps/client-reporting/docs/notes.md",
    ]);
    assert.deepEqual(docsPlan.suites, []);
    assert.deepEqual(docsPlan.reasons, [
        "configuration/docs/widget-release-model.md -> documentation only",
        "configuration/apps/client-reporting/docs/notes.md -> documentation only",
    ]);

    const jsonPlan = planFor(baseReadModel(), [
        "configuration/releases/showcase-examples/showcase-examples-1.1.0.json",
    ]);
    assert.deepEqual(
        jsonPlan.suites.map((suite) => suite.suiteId),
        ["release"],
    );
});
