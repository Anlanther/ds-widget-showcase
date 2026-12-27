import { resolvePlan } from "./plan-resolver.mjs";

export function createSuite(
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

export function createReadModel({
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

export function baseReadModel() {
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
            createSuite("deployment", {
                owners: ["showcase-examples"],
                tier: "nightly",
                specs: ["tests/deployment/showcase.spec.ts"],
                config: "deployment",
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
            createSuite("storybook", {
                owners: ["showcase-examples"],
                tier: "nightly",
                specs: ["tests/storybook/storybook.spec.ts"],
                config: "storybook",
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

export function planFor(model, changedPaths, full = false) {
    return resolvePlan(model, { changedPaths, full });
}

export function suiteIds(plan) {
    return plan.suites.map((suite) => suite.suiteId);
}
