import assert from "node:assert/strict";
import test from "node:test";
import { loadDeploymentConfiguration } from "./resolve-widget-deployment.mjs";
import {
    groupWidgetsByProject,
    resolveWidgetSelection,
} from "./widget-selection.mjs";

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
    assert.deepEqual(widgetTypes(select({ domain: "investment-research" })), [
        "credit-ratings",
        "security-search",
    ]);
    assert.deepEqual(widgetTypes(select({ project: "order-execution" })), [
        "order-blotter",
    ]);
    assert.deepEqual(
        widgetTypes(select({ widgetGroup: "portfolio-analysis" })),
        ["portfolio-exposure"],
    );
    assert.deepEqual(widgetTypes(select({ widget: "credit-ratings" })), [
        "credit-ratings",
    ]);
    assert.deepEqual(
        widgetTypes(select({ widget: "widgets_credit_ratings" })),
        ["credit-ratings"],
    );
    assert.deepEqual(
        widgetTypes(select({ widget: "widgets-credit-ratings" })),
        ["credit-ratings"],
    );
    assert.deepEqual(widgetTypes(select({ widget: "portfolio-exposure" })), [
        "portfolio-exposure",
    ]);
});

test("resolves cross-domain app selection for research-workspace", () => {
    const result = select({ app: "research-workspace" });
    assert.deepEqual(widgetTypes(result), [
        "credit-ratings",
        "security-search",
        "portfolio-exposure",
    ]);
    assert.deepEqual(projectIds(result), [
        "issuer-research",
        "portfolio-exposure",
    ]);
    assert.deepEqual(
        [...new Set(result.widgets.map((widget) => widget.domainId))].sort(),
        ["investment-research", "portfolio-management"],
    );
});

test("workflow-only app selection does not treat the owner project as a widget project", () => {
    for (const appToken of ["case-management", "research-task-routing"]) {
        const result = select({ app: appToken });
        assert.deepEqual(projectIds(result), [
            "issuer-research",
            "portfolio-exposure",
            "showcase-examples",
        ]);
        assert.ok(
            !projectIds(result).includes("research-task-routing"),
            `${appToken} must not include workflow-only owner project`,
        );
    }
});

test("app tokens accept folder IDs, slugs, builtin IDs and folder paths", () => {
    for (const appToken of [
        "research-workspace",
        "builtin:research-workspace",
        "configuration/apps/research-workspace",
        "configuration/apps/research-workspace/",
    ]) {
        const result = select({ app: appToken });
        assert.deepEqual(widgetTypes(result), [
            "credit-ratings",
            "security-search",
            "portfolio-exposure",
        ]);
    }
});

test("selection unions populated selectors, deduplicates and sorts deterministically", () => {
    const unionResult = select({
        domain: "investment-research",
        project: "order-execution",
        widget: "portfolio-exposure",
    });
    assert.deepEqual(widgetTypes(unionResult), [
        "credit-ratings",
        "security-search",
        "order-blotter",
        "portfolio-exposure",
    ]);
    assert.deepEqual(projectIds(unionResult), [
        "issuer-research",
        "order-execution",
        "portfolio-exposure",
    ]);

    const deduplicated = select({
        domain: "investment-research",
        widget: "credit-ratings",
        app: "research-workspace",
    });
    assert.deepEqual(widgetTypes(deduplicated), [
        "credit-ratings",
        "security-search",
        "portfolio-exposure",
    ]);
});

test("empty and all selectors are unconstrained", () => {
    const allResult = select({});
    assert.equal(allResult.widgets.length, 13);
    assert.deepEqual(widgetTypes(allResult), [
        "credit-ratings",
        "security-search",
        "order-blotter",
        "portfolio-exposure",
        "core-chart",
        "core-chat",
        "core-doc-viewer",
        "core-filter",
        "core-grid",
        "message-logger",
        "receive-message",
        "send-message",
        "showcase-console",
    ]);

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
        project: "order-execution",
        app: "",
        widgetGroup: "all",
        widget: "",
    });
    assert.deepEqual(widgetTypes(narrowed), ["order-blotter"]);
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
            assert.match(error.message, /investment-research/);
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
    const research = resolveWidgetSelection({
        widgets: inventory.widgets,
        apps,
        selection: { domain: "investment-research" },
    });
    const projects = groupWidgetsByProject({
        widgets: research.widgets,
        registry,
        version: "1.4.0",
    });
    assert.equal(projects.length, 1);
    assert.equal(projects[0].projectId, "issuer-research");
    assert.equal(projects[0].domainId, "investment-research");
    assert.equal(projects[0].releaseId, "issuer-research-1.4.0");
    assert.deepEqual(projects[0].requiredIntegrationSuites, [
        "tests/compositions/research-workspace.spec.ts",
    ]);
    assert.deepEqual(
        projects[0].widgets.map((widget) => widget.widgetType),
        ["credit-ratings", "security-search"],
    );
    const creditRatings = projects[0].widgets[0];
    assert.deepEqual(creditRatings, {
        widgetType: "credit-ratings",
        widgetName: "credit-ratings",
        nxProjectName: "widgets-credit-ratings",
        container: "widgets_credit_ratings",
        widgetGroup: "issuer-research",
        domainId: "investment-research",
        sourceDirectory:
            "apps/widgets/investment-research/issuer-research/credit-ratings",
        buildOutputPath: "dist/apps/widgets/credit-ratings/browser",
        version: "1.4.0",
        proposedReleaseId: "issuer-research-1.4.0",
    });

    const crossDomain = resolveWidgetSelection({
        widgets: inventory.widgets,
        apps,
        selection: { app: "research-workspace" },
    });
    const crossDomainProjects = groupWidgetsByProject({
        widgets: crossDomain.widgets,
        registry,
        version: "2.0.0",
    });
    assert.deepEqual(
        crossDomainProjects.map((project) => project.projectId),
        ["issuer-research", "portfolio-exposure"],
    );
    for (const project of crossDomainProjects) {
        assert.deepEqual(project.requiredIntegrationSuites, [
            "tests/compositions/research-workspace.spec.ts",
        ]);
    }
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
            id: "builtin:empty-app",
            slug: "empty-app",
            widgetTypes: [],
        },
        {
            folderId: "bad-app",
            id: "builtin:bad-app",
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
