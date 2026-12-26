import assert from "node:assert/strict";
import test from "node:test";
import { resolvePlan } from "./plan-resolver.mjs";

function createSuite(
    suiteId,
    {
        owners = [],
        tier = "impacted",
        specs = [],
        config = "default",
        integration = false,
    } = {},
) {
    return {
        suiteId,
        specs,
        config,
        tier,
        integration,
        owners: new Set(owners),
    };
}

function createReadModel({
    suites = [],
    widgetE2eTargets = [],
    widgetTypeToProject = [],
    widgetDirectoryToProject = [],
    projectsByDirectory = [],
    sharedPackages = [],
    appCompositions = [],
} = {}) {
    const suiteBySpec = new Map();
    for (const suite of suites) {
        for (const spec of suite.specs) {
            suiteBySpec.set(spec, suite);
        }
    }
    return {
        suites: new Map(suites.map((suite) => [suite.suiteId, suite])),
        widgetE2eTargets,
        suiteBySpec,
        widgetTypeToProject: new Map(widgetTypeToProject),
        widgetDirectoryToProject: new Map(widgetDirectoryToProject),
        projectsByDirectory: new Map(projectsByDirectory),
        sharedPackages,
        appCompositions,
    };
}

function baseReadModel() {
    return createReadModel({
        suites: [
            createSuite("compositions-authoring", {
                owners: ["client-reporting"],
                specs: [
                    "tests/compositions/workflow-expansion.spec.ts",
                    "tests/compositions/composition-authoring.spec.ts",
                ],
            }),
            createSuite("compositions-research-workspace", {
                owners: ["issuer-research"],
                specs: ["tests/compositions/research-workspace.spec.ts"],
            }),
            createSuite("release", {
                owners: ["releases"],
                tier: "release",
                specs: ["tests/release/release.spec.ts"],
                config: "release",
            }),
            createSuite("shell", {
                owners: ["showcase"],
                specs: ["tests/shell.spec.ts"],
            }),
            createSuite("visual", {
                owners: ["showcase"],
                tier: "visual",
                specs: ["tests/visual.spec.ts"],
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
        widgetTypeToProject: [
            ["grid", "widgets-core-grid"],
            ["security-search", "issuer-research"],
        ],
        widgetDirectoryToProject: [
            ["apps/widgets/core/data-display/core-grid", "widgets-core-grid"],
        ],
        projectsByDirectory: [
            ["apps/widgets/core/data-display/core-grid", "widgets-core-grid"],
            ["libs/order-service", "order-execution"],
            ["libs/order-service-extra", "order-execution-extra"],
        ],
        sharedPackages: [
            {
                package: "widget-kit-grid",
                path: "libs/widget-kit/grid",
                ownerProjectId: "widgets-core-grid",
                consumerSuites: ["tests/widgets/core-grid.spec.ts"],
            },
            {
                package: "widget-kit-empty",
                path: "libs/widget-kit/empty",
                ownerProjectId: "widgets-core-grid",
                consumerSuites: [],
            },
        ],
        appCompositions: [
            {
                directory: "configuration/apps/client-reporting",
                ownerProjectId: "client-reporting",
                widgetTypes: ["grid", "security-search"],
            },
            {
                directory: "configuration/apps/unregistered",
                ownerProjectId: null,
                widgetTypes: ["grid", "unknown-widget"],
            },
            {
                directory: "configuration/apps/empty",
                ownerProjectId: "showcase",
                widgetTypes: [],
            },
        ],
    });
}

function planFor(model, changedPaths, full = false) {
    return resolvePlan(model, { changedPaths, full });
}

function suiteIds(plan) {
    return plan.suites.map((suite) => suite.suiteId);
}

test("full runs select every suite and widget target with full-run reasons", () => {
    const model = baseReadModel();
    const plan = resolvePlan(model, { changedPaths: [], full: true });
    assert.equal(plan.full, true);
    assert.deepEqual(plan.changedPaths, []);
    assert.deepEqual(suiteIds(plan), [
        "compositions-authoring",
        "compositions-research-workspace",
        "release",
        "shell",
        "visual",
        "widget-lifecycle",
        "widgets-core-grid",
    ]);
    assert.deepEqual(
        plan.widgetE2e.map((target) => target.projectName),
        ["widgets-core-grid"],
    );
    assert.equal(
        plan.reasons[0],
        "full run requested -> compositions-authoring",
    );
    assert.ok(
        plan.reasons.includes("full run requested -> widgets-core-grid:e2e"),
    );
});

test("an empty change set reports no changed paths", () => {
    const plan = resolvePlan(baseReadModel(), { changedPaths: [] });
    assert.equal(plan.full, false);
    assert.deepEqual(plan.suites, []);
    assert.deepEqual(plan.widgetE2e, []);
    assert.deepEqual(plan.reasons, ["no changed paths"]);
});

test("documentation changes select no suites and keep the normalized path in reasons", () => {
    const plan = planFor(baseReadModel(), [
        "./docs/testing.md",
        "README.md",
        "tests/notes.md",
    ]);
    assert.deepEqual(plan.suites, []);
    assert.deepEqual(plan.widgetE2e, []);
    assert.deepEqual(plan.reasons, [
        "docs/testing.md -> documentation only",
        "README.md -> documentation only",
        "tests/notes.md -> documentation only",
    ]);
    assert.deepEqual(plan.changedPaths, [
        "./docs/testing.md",
        "README.md",
        "tests/notes.md",
    ]);
});

test("shared test and CI infrastructure changes select the full set", () => {
    const model = baseReadModel();
    const all = resolvePlan(model, { full: true });
    for (const changed of [
        "tests/pages/workspace-page.ts",
        "tests/fixtures/workspace.json",
        "tests/models/plan.ts",
        "tests/utils/reset-state.mjs",
        "playwright.config.ts",
        ".github/workflows/ci.yml",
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
});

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

test("a known spec path selects only its own suite", () => {
    const changed = "tests/compositions/research-workspace.spec.ts";
    const plan = planFor(baseReadModel(), [changed]);
    assert.deepEqual(suiteIds(plan), ["compositions-research-workspace"]);
    assert.deepEqual(plan.reasons, [
        `${changed} changed directly -> compositions-research-workspace`,
    ]);
});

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

test("release surface changes select only release-tier suites", () => {
    const changed = "configuration/environments/development/pointers.json";
    const plan = planFor(baseReadModel(), [changed]);
    assert.deepEqual(suiteIds(plan), ["release"]);
    assert.deepEqual(plan.widgetE2e, []);
    assert.deepEqual(plan.reasons, [
        `${changed} changes the release surface -> release`,
    ]);
});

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
        "configuration/widgets/notes.md is an unknown path -> compositions-authoring",
    );
});

test("widget directory changes select owning project suites and the local e2e target", () => {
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

test("unclassified test paths, app configuration and unknown paths fail closed to the full set", () => {
    const model = baseReadModel();
    const all = resolvePlan(model, { full: true });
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

test("known composition and widget paths take precedence over later rules", () => {
    const model = baseReadModel();
    const plan = planFor(model, [
        "configuration/apps/empty/composition.json",
        "libs/widget-kit/grid/src/index.ts",
    ]);
    assert.deepEqual(suiteIds(plan), [
        "compositions-authoring",
        "shell",
        "widgets-core-grid",
    ]);
    assert.ok(
        plan.reasons.includes(
            "configuration/apps/empty/composition.json changes composition configuration/apps/empty (showcase) -> shell",
        ),
    );
    assert.ok(
        plan.reasons.includes(
            "libs/widget-kit/grid/src/index.ts changes shared package widget-kit-grid (tests/widgets/core-grid.spec.ts) -> widgets-core-grid",
        ),
    );
});
