import assert from "node:assert/strict";
import test from "node:test";
import { loadDeploymentConfiguration } from "../plan/deployment-config.mjs";
import {
    groupWidgetsByProject,
    resolveWidgetSelection,
} from "./widget-selection.mjs";

const ALL_CORE_WIDGETS = [
    "ai-chat-demo",
    "chart-demo",
    "config-chart",
    "config-grid",
    "core-doc-viewer",
    "core-filter",
    "grid-demo",
    "message-logger",
    "receive-message",
    "send-message",
    "showcase-console",
];

function select(selection) {
    const { inventory, apps } = loadDeploymentConfiguration();
    return resolveWidgetSelection({
        widgets: inventory.widgets,
        apps,
        selection,
    });
}

function widgetTypes(result) {
    return result.widgets.map((widget) => widget.metadata.type);
}

function projectIds(result) {
    return [...new Set(result.widgets.map((widget) => widget.projectId))];
}

test("selects widgets by domain, project, widget group and widget tokens", () => {
    assert.deepEqual(widgetTypes(select({ domain: "core" })), ALL_CORE_WIDGETS);
    assert.deepEqual(
        widgetTypes(select({ project: "showcase-examples" })),
        ALL_CORE_WIDGETS,
    );
    assert.deepEqual(widgetTypes(select({ widgetGroup: "data-display" })), [
        "chart-demo",
        "config-chart",
        "config-grid",
        "core-doc-viewer",
        "grid-demo",
    ]);
    assert.deepEqual(widgetTypes(select({ widget: "grid-demo" })), [
        "grid-demo",
    ]);
    assert.deepEqual(widgetTypes(select({ widget: "widgets_grid_demo" })), [
        "grid-demo",
    ]);
    assert.deepEqual(widgetTypes(select({ widget: "widgets-grid-demo" })), [
        "grid-demo",
    ]);
    assert.deepEqual(widgetTypes(select({ widget: "chart-demo" })), [
        "chart-demo",
    ]);
});

test("resolves app selection for core-dashboard", () => {
    const result = select({ app: "core-dashboard" });
    assert.deepEqual(widgetTypes(result), ALL_CORE_WIDGETS);
    assert.deepEqual(projectIds(result), ["showcase-examples"]);
    assert.deepEqual(
        [...new Set(result.widgets.map((widget) => widget.domainId))].sort(),
        ["core"],
    );
});

test("app tokens accept folder IDs, slugs, builtin IDs and folder paths", () => {
    for (const appToken of [
        "core-dashboard",
        "configuration/apps/core-dashboard",
        "configuration/apps/core-dashboard/",
    ]) {
        const result = select({ app: appToken });
        assert.deepEqual(widgetTypes(result), ALL_CORE_WIDGETS);
    }
});

test("selection unions populated selectors, deduplicates and sorts deterministically", () => {
    const unionResult = select({
        domain: "core",
        project: "showcase-examples",
        widget: "grid-demo",
    });
    assert.deepEqual(widgetTypes(unionResult), ALL_CORE_WIDGETS);
    assert.deepEqual(projectIds(unionResult), ["showcase-examples"]);

    const deduplicated = select({
        domain: "core",
        widget: "grid-demo",
        app: "core-dashboard",
    });
    assert.deepEqual(widgetTypes(deduplicated), ALL_CORE_WIDGETS);
});

test("empty and all selectors are unconstrained", () => {
    const allResult = select({});
    assert.equal(allResult.widgets.length, 11);
    assert.deepEqual(widgetTypes(allResult), ALL_CORE_WIDGETS);

    const explicitAll = select({
        domain: "all",
        project: "all",
        app: "all",
        widgetGroup: "all",
        widget: "all",
    });
    assert.deepEqual(widgetTypes(explicitAll), widgetTypes(allResult));

    const narrowed = select({
        domain: "all",
        project: "showcase-examples",
        app: "",
        widgetGroup: "all",
        widget: "",
    });
    assert.deepEqual(widgetTypes(narrowed), ALL_CORE_WIDGETS);
});

test("unknown tokens fail before any build and list available values", () => {
    assert.throws(
        () => select({ domain: "missing-domain" }),
        (error) => {
            assert.match(
                error.message,
                /unknown domain selection: missing-domain/,
            );
            assert.match(error.message, /Available domains:/);
            assert.match(error.message, /core/);
            assert.match(error.message, /Available widgets:/);
            return true;
        },
    );
    assert.throws(
        () => select({ project: "missing-project" }),
        /unknown project selection: missing-project[\s\S]*Available projects:/,
    );
    assert.throws(
        () => select({ app: "missing-app" }),
        /unknown app selection: missing-app[\s\S]*Available apps:/,
    );
    assert.throws(
        () => select({ widgetGroup: "missing-group" }),
        /unknown widget group selection: missing-group/,
    );
    assert.throws(
        () => select({ widget: "missing-widget" }),
        /unknown widget selection: missing-widget/,
    );
    assert.throws(
        () =>
            select({
                domain: "missing-domain",
                project: "missing-project",
                app: "missing-app",
                widgetGroup: "missing-group",
                widget: "missing-widget",
            }),
        (error) => {
            assert.match(error.message, /unknown domain selection/);
            assert.match(error.message, /unknown project selection/);
            assert.match(error.message, /unknown app selection/);
            assert.match(error.message, /unknown widget group selection/);
            assert.match(error.message, /unknown widget selection/);
            return true;
        },
    );
});

test("groups selected widgets into per-project matrix entries", () => {
    const { inventory, registry, apps } = loadDeploymentConfiguration();
    const selection = resolveWidgetSelection({
        widgets: inventory.widgets,
        apps,
        selection: { domain: "core" },
    });
    const projects = groupWidgetsByProject({
        widgets: selection.widgets,
        registry,
        version: "1.4.0",
    });
    assert.equal(projects.length, 1);
    assert.equal(projects[0].projectId, "showcase-examples");
    assert.equal(projects[0].domainId, "core");
    assert.equal(projects[0].releaseId, "showcase-examples-1.4.0");
    assert.deepEqual(projects[0].requiredIntegrationSuites, [
        "tests/shell/workbench-layout.spec.ts",
        "tests/shell/admin-tabs.spec.ts",
        "tests/interop/interop.spec.ts",
        "tests/widgets/widget-state.spec.ts",
    ]);
    assert.deepEqual(
        projects[0].widgets.map((widget) => widget.widgetType),
        ALL_CORE_WIDGETS,
    );
    assert.deepEqual(projects[0].widgets[0], {
        widgetType: "ai-chat-demo",
        widgetName: "ai-chat-demo",
        nxProjectName: "widgets-ai-chat-demo",
        container: "widgets_ai_chat_demo",
        widgetGroup: "collaboration",
        domainId: "core",
        sourceDirectory: "apps/widgets/core/collaboration/ai-chat-demo",
        buildOutputPath: "dist/apps/widgets/ai-chat-demo/browser",
        version: "1.4.0",
        proposedReleaseId: "showcase-examples-1.4.0",
    });
});

test("reports app selection problems and unconstrained empty selections", () => {
    const widgets = [
        {
            domainId: "core",
            projectId: "project-a",
            metadata: { type: "alpha" },
            container: "widgets_alpha",
            projectName: "widgets-alpha",
            widgetName: "alpha",
            widgetGroupDirectory: "examples",
        },
    ];
    const apps = [
        {
            folderId: "empty-app",
            id: "empty-app",
            slug: "empty-app",
            widgetTypes: [],
        },
        {
            folderId: "bad-app",
            id: "bad-app",
            slug: "bad-app",
            widgetTypes: ["alpha", "missing-widget"],
        },
    ];
    assert.throws(
        () =>
            resolveWidgetSelection({
                widgets,
                apps,
                selection: { app: "empty-app" },
            }),
        /- app "empty-app" has no workspace widget types\./,
    );
    assert.throws(
        () =>
            resolveWidgetSelection({
                widgets,
                apps,
                selection: { app: "bad-app" },
            }),
        /- app "bad-app" references unknown widget type "missing-widget"\./,
    );
    assert.throws(
        () => resolveWidgetSelection({ widgets: [], apps: [], selection: {} }),
        /Widget deployment selection matched no widgets\.\nAvailable domains: \(none\)\.\nAvailable widgets: \(none\)\./,
    );
});

test("groups widgets by project with validated versions and normalized build roots", () => {
    const widget = {
        metadata: { type: "alpha" },
        projectId: "project-a",
        widgetName: "alpha",
        projectName: "widgets-alpha",
        container: "widgets_alpha",
        widgetGroupDirectory: "examples",
        domainId: "core",
        directory: "apps/widgets/core/examples/alpha",
    };
    const registry = new Map([
        [
            "project-a",
            { projectId: "project-a", domainId: "core", e2eSuites: [] },
        ],
    ]);
    assert.throws(
        () =>
            groupWidgetsByProject({
                widgets: [widget],
                registry,
                version: "   ",
            }),
        /A deployment version is required to group widgets\./,
    );
    assert.throws(
        () =>
            groupWidgetsByProject({
                widgets: [widget],
                registry: new Map(),
                version: "1.0.0",
            }),
        /Widget "alpha" belongs to unregistered project "project-a"\./,
    );
    assert.throws(
        () =>
            groupWidgetsByProject({
                widgets: [widget],
                registry,
                version: "1.0.0+build",
            }),
        /Proposed release ID "project-a-1\.0\.0\+build" for project "project-a" is invalid\. Use a semver version without build metadata\./,
    );
    const grouped = groupWidgetsByProject({
        widgets: [widget],
        registry,
        version: "1.0.0",
        buildRootDirectory: "dist\\apps\\widgets\\",
    });
    assert.equal(
        grouped[0].widgets[0].buildOutputPath,
        "dist/apps/widgets/alpha/browser",
    );
    assert.equal(
        grouped[0].widgets[0].sourceDirectory,
        "apps/widgets/core/examples/alpha",
    );
    assert.deepEqual(grouped[0].requiredIntegrationSuites, []);
});
