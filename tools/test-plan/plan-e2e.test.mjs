import assert from "node:assert/strict";
import test from "node:test";
import {
    DEFAULT_WORKSPACE_ROOT,
    resolveE2ePlan,
} from "./plan-e2e.mjs";

function planFor(changedPaths, full = false) {
    return resolveE2ePlan({
        workspaceRoot: DEFAULT_WORKSPACE_ROOT,
        changedPaths,
        full,
    });
}

function suiteIds(plan) {
    return plan.suites.map((suite) => suite.suiteId);
}

test("docs-only changes select no suites", () => {
    const plan = planFor(["docs/testing.md", "README.md"]);
    assert.deepEqual(plan.suites, []);
    assert.deepEqual(plan.widgetE2e, []);
});

test("a widget change selects the owning project suites and local e2e target", () => {
    const plan = planFor([
        "apps/widgets/core/data-display/core-grid/src/app/widget.component.ts",
    ]);
    assert.ok(suiteIds(plan).includes("widgets-core-grid"));
    assert.ok(
        plan.widgetE2e.some(
            (target) => target.projectName === "widgets-core-grid",
        ),
    );
});

test("a composition change selects the owner, referenced widget projects and workflow suites", () => {
    const plan = planFor(["configuration/apps/client-reporting/composition.json"]);
    const ids = suiteIds(plan);
    assert.ok(ids.includes("compositions-authoring"));
    assert.ok(ids.includes("widgets-core-chart"));
    assert.ok(ids.includes("widgets-core-grid"));
    assert.ok(ids.includes("compositions-research-workspace"));
});

test("release configuration changes select the release suite", () => {
    const plan = planFor([
        "configuration/environments/development/pointers.json",
    ]);
    assert.deepEqual(suiteIds(plan), ["release"]);
});

test("shared package changes select consumer suites", () => {
    const gridPlan = planFor(["libs/widget-kit/grid/src/index.ts"]);
    assert.ok(suiteIds(gridPlan).includes("widgets-core-grid"));
    const instrumentPlan = planFor([
        "libs/widget-kit/instrument/src/index.ts",
    ]);
    assert.ok(
        suiteIds(instrumentPlan).includes("compositions-research-workspace"),
    );
});

test("host changes select impacted and visual suites plus all widget e2e targets", () => {
    const plan = planFor(["apps/showcase/src/app/app.component.ts"]);
    const ids = suiteIds(plan);
    assert.ok(ids.includes("shell"));
    assert.ok(ids.includes("visual"));
    assert.ok(!ids.includes("release"));
    assert.ok(plan.widgetE2e.length > 0);
});

test("shared test infrastructure changes select the full set", () => {
    const plan = planFor(["tests/pages/workspace-page.ts"]);
    const all = planFor([], true);
    assert.deepEqual(suiteIds(plan), suiteIds(all));
    assert.ok(plan.suites.length > 0);
});

test("unknown paths fail closed to the full set", () => {
    const plan = planFor(["some/unclassified/file.ts"]);
    const all = planFor([], true);
    assert.deepEqual(suiteIds(plan), suiteIds(all));
    assert.deepEqual(plan.widgetE2e, all.widgetE2e);
});
