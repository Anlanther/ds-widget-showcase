import assert from "node:assert/strict";
import test from "node:test";
import {
    createReadModel,
    createSuite,
    planFor,
    suiteIds,
} from "../plan/plan-test-helpers.mjs";

function shellReadModel() {
    return createReadModel({
        suites: [
            createSuite("compositions-authoring", {
                owners: ["research-task-routing"],
                specs: [
                    "tests/compositions/workflow-expansion.spec.ts",
                    "tests/compositions/composition-authoring.spec.ts",
                ],
            }),
            createSuite("shell", {
                owners: ["showcase-examples"],
                specs: [
                    "tests/shell/workbench-layout.spec.ts",
                    "tests/shell/admin-tabs.spec.ts",
                ],
            }),
            createSuite("mobile", {
                owners: ["showcase-examples"],
                specs: ["tests/shell/mobile.spec.ts"],
            }),
            createSuite("catalog", {
                owners: ["showcase-examples"],
                specs: ["tests/catalog/app-catalog.spec.ts"],
            }),
            createSuite("interop", {
                owners: ["showcase-examples"],
                specs: ["tests/interop/interop.spec.ts"],
            }),
            createSuite("visual", {
                owners: ["showcase-examples"],
                tier: "visual",
                specs: ["tests/visual/showcase.visual.spec.ts"],
            }),
            createSuite("widget-lifecycle", {
                owners: ["showcase-examples"],
                specs: ["tests/widgets/widget-lifecycle.spec.ts"],
            }),
            createSuite("widgets-core-grid", {
                owners: ["widgets-core-grid"],
                specs: ["tests/widgets/core-grid.spec.ts"],
            }),
        ],
        widgetE2eTargets: [
            {
                projectName: "widgets-core-grid",
                projectId: "widgets-core-grid",
                directory: "apps/widgets/core/data-display/core-grid",
                command: "npx nx run widgets-core-grid:e2e",
            },
        ],
    });
}

test("shell changes select the shell suites without widget targets", () => {
    const changed = "apps/showcase/src/app/shell/shell.ts";
    const plan = planFor(shellReadModel(), [changed]);
    assert.deepEqual(suiteIds(plan), [
        "catalog",
        "interop",
        "mobile",
        "shell",
        "visual",
        "widget-lifecycle",
    ]);
    assert.deepEqual(plan.widgetE2e, []);
    const reason = `${changed} changes the shell or workbench`;
    assert.deepEqual(plan.reasons, [
        `${reason} -> shell`,
        `${reason} -> mobile`,
        `${reason} -> visual`,
        `${reason} -> catalog`,
        `${reason} -> interop`,
        `${reason} -> widget-lifecycle`,
    ]);
});

test("workbench changes use the same narrow selection", () => {
    const changed =
        "apps/showcase/src/app/features/workbench/workspace-page.ts";
    const plan = planFor(shellReadModel(), [changed]);
    assert.deepEqual(suiteIds(plan), [
        "catalog",
        "interop",
        "mobile",
        "shell",
        "visual",
        "widget-lifecycle",
    ]);
    assert.deepEqual(plan.widgetE2e, []);
});

test("shell nested component changes are classified by the shell rule", () => {
    const changed =
        "apps/showcase/src/app/shell/components/shell-tabs/shell-tabs.ts";
    const plan = planFor(shellReadModel(), [changed]);
    assert.ok(suiteIds(plan).includes("shell"));
    assert.ok(
        plan.reasons.includes(
            `${changed} changes the shell or workbench -> shell`,
        ),
    );
});
