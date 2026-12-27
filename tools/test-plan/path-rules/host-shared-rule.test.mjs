import assert from "node:assert/strict";
import test from "node:test";
import {
    baseReadModel,
    createReadModel,
    createSuite,
    planFor,
    suiteIds,
} from "../plan/plan-test-helpers.mjs";

test("host and shared runtime changes select impacted and visual suites plus widget targets", () => {
    const changed = "apps/showcase/src/main.ts";
    const plan = planFor(baseReadModel(), [changed]);
    assert.deepEqual(suiteIds(plan), [
        "compositions-authoring",
        "compositions-research-workspace",
        "shell",
        "visual",
        "widget-lifecycle",
        "widgets-core-grid",
    ]);
    assert.deepEqual(
        plan.widgetE2e.map((target) => target.projectName),
        ["widgets-core-grid"],
    );
    const reason = `${changed} changes the host or shared runtime`;
    assert.deepEqual(plan.reasons, [
        `${reason} -> compositions-authoring`,
        `${reason} -> compositions-research-workspace`,
        `${reason} -> shell`,
        `${reason} -> visual`,
        `${reason} -> widget-lifecycle`,
        `${reason} -> widgets-core-grid`,
        `${reason} -> widgets-core-grid:e2e`,
    ]);
});

test("shared libraries select the full impacted and visual tiers without widget targets", () => {
    for (const changed of [
        "libs/interop/src/index.ts",
        "libs/shared-state/src/index.ts",
        "libs/widget-frame/src/index.ts",
        "libs/design-system/ui/src/index.ts",
        "libs/date-service/src/index.ts",
    ]) {
        const plan = planFor(baseReadModel(), [changed]);
        assert.deepEqual(
            suiteIds(plan),
            [
                "compositions-authoring",
                "compositions-research-workspace",
                "shell",
                "visual",
                "widget-lifecycle",
                "widgets-core-grid",
            ],
            changed,
        );
        assert.deepEqual(
            plan.widgetE2e.map((target) => target.projectName),
            ["widgets-core-grid"],
            changed,
        );
    }
});

test("host bootstrap files keep the wide selection", () => {
    for (const changed of [
        "apps/showcase/src/main.ts",
        "apps/showcase/src/app/app.config.ts",
        "apps/showcase/src/app/app.routes.ts",
        "apps/showcase/src/app/core/host/showcase-host-bridge.ts",
        "apps/showcase/src/app/features/apps/apps-page.ts",
        "apps/showcase/public/module-federation.manifest.json",
    ]) {
        const plan = planFor(baseReadModel(), [changed]);
        assert.ok(suiteIds(plan).includes("shell"), changed);
        assert.ok(suiteIds(plan).includes("widgets-core-grid"), changed);
        assert.ok(
            plan.widgetE2e.some(
                (target) => target.projectName === "widgets-core-grid",
            ),
            changed,
        );
    }
});

test("a shell component does not trigger the host runtime rule", () => {
    const model = createReadModel({
        suites: [
            createSuite("shell", { owners: ["showcase-examples"] }),
            createSuite("widgets-core-grid", { owners: ["widgets-core-grid"] }),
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
    const plan = planFor(model, [
        "apps/showcase/src/app/shell/components/shell-tabs/shell-tabs.ts",
    ]);
    assert.ok(suiteIds(plan).includes("shell"));
    assert.ok(!suiteIds(plan).includes("widgets-core-grid"));
    assert.deepEqual(plan.widgetE2e, []);
});
