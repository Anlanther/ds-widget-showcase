import assert from "node:assert/strict";
import test from "node:test";
import {
    baseReadModel,
    createReadModel,
    createSuite,
    planFor,
    suiteIds,
} from "./fixtures.mjs";

const CORE_GRID_TARGET = {
    projectName: "widgets-core-grid",
    projectId: "widgets-core-grid",
    directory: "apps/widgets/core/data-display/core-grid",
    command: "npx nx run widgets-core-grid:e2e",
};

function shellReadModel() {
    return createReadModel({
        suites: [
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
        widgetE2eTargets: [CORE_GRID_TARGET],
    });
}

test("documentation changes select no suites and keep normalized reasons", () => {
    const changedPaths = [
        "./docs/testing.md",
        "README.md",
        "tests/notes.md",
        "configuration/docs/app-categories.md",
    ];
    const plan = planFor(baseReadModel(), changedPaths);
    assert.deepEqual(plan.suites, []);
    assert.deepEqual(plan.widgetE2e, []);
    assert.deepEqual(plan.reasons, [
        "docs/testing.md -> documentation only",
        "README.md -> documentation only",
        "tests/notes.md -> documentation only",
        "configuration/docs/app-categories.md -> documentation only",
    ]);
    assert.deepEqual(plan.changedPaths, changedPaths);
});

test("configuration docs are documentation only while JSON keeps its rule", () => {
    const docsPlan = planFor(baseReadModel(), [
        "configuration/docs/widget-release-model.md",
        "configuration/apps/core-dashboard/docs/notes.md",
    ]);
    assert.deepEqual(docsPlan.suites, []);
    assert.deepEqual(docsPlan.reasons, [
        "configuration/docs/widget-release-model.md -> documentation only",
        "configuration/apps/core-dashboard/docs/notes.md -> documentation only",
    ]);
    const jsonPlan = planFor(baseReadModel(), [
        "configuration/releases/showcase-examples/showcase-examples-1.1.0.json",
    ]);
    assert.deepEqual(suiteIds(jsonPlan), ["release"]);
});

test("shared test infrastructure and workflow paths classify", () => {
    const model = baseReadModel();
    const all = planFor(model, [], true);
    for (const changed of [
        "tests/pages/workspace-page.ts",
        "tests/fixtures/workspace.json",
        "tests/models/plan.ts",
        "tests/utils/reset-state.mjs",
        "playwright.config.ts",
    ]) {
        const plan = planFor(model, [changed]);
        assert.deepEqual(suiteIds(plan), suiteIds(all), changed);
        assert.deepEqual(plan.widgetE2e, all.widgetE2e, changed);
        assert.ok(
            plan.reasons.includes(
                `${changed} changes shared test or CI infrastructure -> shell`,
            ),
            changed,
        );
    }
    const workflow = planFor(model, [".github/workflows/ci.yml"]);
    assert.deepEqual(workflow.suites, []);
    assert.deepEqual(workflow.widgetE2e, []);
    assert.deepEqual(workflow.reasons, [
        ".github/workflows/ci.yml -> workflow only",
    ]);
});

test("global workspace configuration changes select the full set", () => {
    const model = baseReadModel();
    const all = planFor(model, [], true);
    for (const changed of [
        "configuration/ports/ports.json",
        "configuration/projects/showcase-examples.json",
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

test("known spec paths select only their own suite", () => {
    const changed = "tests/widgets/core-grid.spec.ts";
    const plan = planFor(baseReadModel(), [changed]);
    assert.deepEqual(suiteIds(plan), ["widgets-core-grid"]);
    assert.deepEqual(plan.reasons, [
        `${changed} changed directly -> widgets-core-grid`,
    ]);
});

test("lifecycle record changes select owning widget project and lifecycle suite", () => {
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

test("tooling paths classify deployment, release, runtime and pure tooling", () => {
    const model = baseReadModel();
    const all = planFor(model, [], true);
    const deploy = planFor(model, ["tools/deploy/serve-static.mjs"]);
    assert.deepEqual(suiteIds(deploy), ["deployment", "release", "storybook"]);
    assert.deepEqual(deploy.widgetE2e, []);
    assert.deepEqual(deploy.reasons, [
        "tools/deploy/serve-static.mjs changes deployment tooling -> deployment",
        "tools/deploy/serve-static.mjs changes deployment tooling -> storybook",
        "tools/deploy/serve-static.mjs changes deployment tooling -> release",
    ]);

    const release = planFor(model, ["tools/releases/publish-release.mjs"]);
    assert.deepEqual(suiteIds(release), ["release"]);
    assert.deepEqual(release.reasons, [
        "tools/releases/publish-release.mjs changes release tooling -> release",
    ]);

    for (const changed of [
        "tools/local-backend/server.mjs",
        "tools/local-widget-host/server.mjs",
        "tools/local-dev/stop-local.mjs",
        "tools/shared/validation/validation.mjs",
        "tools/date-service.mjs",
        "tools/local-backend/server.test.mjs",
    ]) {
        const plan = planFor(model, [changed]);
        assert.deepEqual(suiteIds(plan), suiteIds(all), changed);
        assert.deepEqual(plan.widgetE2e, all.widgetE2e, changed);
        assert.ok(
            plan.reasons.includes(
                `${changed} changes runtime tooling -> shell`,
            ),
            changed,
        );
    }

    for (const changed of [
        "tools/docs-check/check-docs.mjs",
        "tools/docs-check/checks/index-check.test.mjs",
        "tools/ports/check-ports.mjs",
        "tools/projects/project-registry.mjs",
        "tools/test-plan/plan-e2e.mjs",
        "tools/test-plan/src/rules.mjs",
        "tools/widget-plugin/src/index.ts",
        "tools/check-tool-module-size.mjs",
        "tools/check-tool-module-size.test.mjs",
        "tools/ci-workflows.test.mjs",
    ]) {
        const plan = planFor(model, [changed]);
        assert.deepEqual(plan.suites, [], changed);
        assert.deepEqual(plan.widgetE2e, [], changed);
        assert.deepEqual(plan.reasons, [`${changed} -> tooling only`], changed);
    }

    const deployTest = planFor(model, [
        "tools/deploy/cli-entrypoints.test.mjs",
    ]);
    assert.deepEqual(suiteIds(deployTest), [
        "deployment",
        "release",
        "storybook",
    ]);
    const docsTest = planFor(model, ["tools/docs-check/check-docs.test.mjs"]);
    assert.deepEqual(docsTest.suites, []);
});

test("shell and workbench changes select shell suites without widget targets", () => {
    for (const changed of [
        "apps/showcase/src/app/shell/shell.ts",
        "apps/showcase/src/app/features/workbench/workspace-page.ts",
    ]) {
        const plan = planFor(shellReadModel(), [changed]);
        assert.deepEqual(
            suiteIds(plan),
            [
                "catalog",
                "interop",
                "mobile",
                "shell",
                "visual",
                "widget-lifecycle",
            ],
            changed,
        );
        assert.deepEqual(plan.widgetE2e, [], changed);
        const reason = `${changed} changes the shell or workbench`;
        assert.deepEqual(
            plan.reasons,
            [
                `${reason} -> shell`,
                `${reason} -> mobile`,
                `${reason} -> visual`,
                `${reason} -> catalog`,
                `${reason} -> interop`,
                `${reason} -> widget-lifecycle`,
            ],
            changed,
        );
    }
    const nested = planFor(shellReadModel(), [
        "apps/showcase/src/app/shell/components/shell-tabs/shell-tabs.ts",
    ]);
    assert.ok(suiteIds(nested).includes("shell"));
});

test("host and shared runtime changes select impacted and visual suites plus widget targets", () => {
    const model = baseReadModel();
    const changed = "apps/showcase/src/main.ts";
    const plan = planFor(model, [changed]);
    assert.deepEqual(suiteIds(plan), [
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
        `${reason} -> shell`,
        `${reason} -> visual`,
        `${reason} -> widget-lifecycle`,
        `${reason} -> widgets-core-grid`,
        `${reason} -> widgets-core-grid:e2e`,
    ]);

    for (const changed of [
        "libs/interop/src/index.ts",
        "libs/shared-state/src/index.ts",
        "libs/widget-frame/src/index.ts",
        "libs/design-system/ui/src/index.ts",
        "libs/date-service/src/index.ts",
    ]) {
        const sharedPlan = planFor(model, [changed]);
        assert.deepEqual(
            suiteIds(sharedPlan),
            ["shell", "visual", "widget-lifecycle", "widgets-core-grid"],
            changed,
        );
        assert.deepEqual(
            sharedPlan.widgetE2e.map((target) => target.projectName),
            ["widgets-core-grid"],
            changed,
        );
    }

    for (const changed of [
        "apps/showcase/src/main.ts",
        "apps/showcase/src/app/app.ts",
        "apps/showcase/src/app/app.routes.ts",
        "apps/showcase/src/app/core/host/showcase-host-bridge.ts",
        "apps/showcase/src/app/features/apps/apps-page.ts",
        "apps/showcase/public/module-federation.manifest.json",
    ]) {
        const wide = planFor(model, [changed]);
        assert.ok(suiteIds(wide).includes("shell"), changed);
        assert.ok(suiteIds(wide).includes("widgets-core-grid"), changed);
        assert.ok(
            wide.widgetE2e.some(
                (target) => target.projectName === "widgets-core-grid",
            ),
            changed,
        );
    }

    const shellOnly = planFor(
        createReadModel({
            suites: [
                createSuite("shell", { owners: ["showcase-examples"] }),
                createSuite("widgets-core-grid", {
                    owners: ["widgets-core-grid"],
                }),
            ],
            widgetE2eTargets: [CORE_GRID_TARGET],
        }),
        ["apps/showcase/src/app/shell/components/shell-tabs/shell-tabs.ts"],
    );
    assert.ok(suiteIds(shellOnly).includes("shell"));
    assert.ok(!suiteIds(shellOnly).includes("widgets-core-grid"));
    assert.deepEqual(shellOnly.widgetE2e, []);
});

test("release surface changes select only release-tier suites", () => {
    const changed = "configuration/environments/development/pointers.json";
    const plan = planFor(baseReadModel(), [changed]);
    assert.deepEqual(suiteIds(plan), ["release"]);
    assert.deepEqual(plan.widgetE2e, []);
    assert.deepEqual(plan.reasons, [
        `${changed} changes the release surface -> release`,
    ]);
});

test("widget directory changes select owning project suites and local e2e target", () => {
    const changed = "apps/widgets/core/data-display/core-grid/src/index.ts";
    const plan = planFor(baseReadModel(), [changed]);
    assert.deepEqual(suiteIds(plan), ["widgets-core-grid"]);
    assert.deepEqual(
        plan.widgetE2e.map((target) => target.projectName),
        ["widgets-core-grid"],
    );
    const reason = `${changed} changes widget apps/widgets/core/data-display/core-grid`;
    assert.deepEqual(plan.reasons, [
        `${reason} (widgets-core-grid) -> widgets-core-grid`,
        `${reason} -> widgets-core-grid:e2e`,
    ]);
});

test("shared package changes select consumer suites or fall back to owner suites", () => {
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

test("library directory changes select owning project suites", () => {
    const changed = "libs/core-demo-service/src/index.ts";
    const plan = planFor(
        createReadModel({
            suites: [
                createSuite("interop", {
                    owners: ["showcase-examples"],
                    specs: ["tests/interop/interop.spec.ts"],
                }),
            ],
            projectsByDirectory: [
                ["libs/core-demo-service", "showcase-examples"],
                ["libs/core-demo-service-extra", "showcase-examples-extra"],
            ],
        }),
        [changed],
    );
    assert.deepEqual(suiteIds(plan), ["interop"]);
    assert.deepEqual(plan.reasons, [
        `${changed} changes library libs/core-demo-service (showcase-examples) -> interop`,
    ]);
});

test("unclassified paths fail closed to the full set", () => {
    const model = baseReadModel();
    const all = planFor(model, [], true);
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
