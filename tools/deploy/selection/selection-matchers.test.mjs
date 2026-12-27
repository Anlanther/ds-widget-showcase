import assert from "node:assert/strict";
import test from "node:test";
import {
    applyAppSelection,
    applyWidgetDimensionSelection,
    collectSelectionProblems,
    formatSelectionError,
    matchesWidgetToken,
    WIDGET_SELECTION_DIMENSIONS,
} from "./selection-matchers.mjs";

function widget(overrides = {}) {
    return {
        metadata: { type: "alpha" },
        domainId: "core",
        projectId: "project-a",
        container: "widgets_alpha",
        projectName: "widgets-alpha",
        widgetName: "alpha",
        widgetGroupDirectory: "examples",
        ...overrides,
    };
}

test("matches widget tokens by type, container, Nx project and widget name", () => {
    const alpha = widget();
    assert.equal(matchesWidgetToken(alpha, "alpha"), true);
    assert.equal(matchesWidgetToken(alpha, "widgets_alpha"), true);
    assert.equal(matchesWidgetToken(alpha, "widgets-alpha"), true);
    assert.equal(matchesWidgetToken(alpha, "missing"), false);
    assert.equal(matchesWidgetToken(widget({ projectName: null }), "null"), false);
});

test("applies ordered widget dimension matchers and records unknown tokens", () => {
    const selected = new Set();
    const unknown = {
        domain: [],
        project: [],
        app: [],
        widgetGroup: [],
        widget: [],
    };
    const alpha = widget();
    const beta = widget({
        metadata: { type: "beta" },
        projectId: "project-b",
        widgetGroupDirectory: "other",
    });
    for (const descriptor of WIDGET_SELECTION_DIMENSIONS) {
        if (descriptor.dimension === "domain") {
            applyWidgetDimensionSelection({
                ...descriptor,
                tokens: ["core", "missing-domain"],
                widgets: [alpha, beta],
                add: (item) => selected.add(item.metadata.type),
                unknown,
            });
        }
    }
    assert.deepEqual([...selected], ["alpha", "beta"]);
    assert.deepEqual(unknown.domain, ["missing-domain"]);

    const projectSelection = new Set();
    const projectUnknown = {
        domain: [],
        project: [],
        app: [],
        widgetGroup: [],
        widget: [],
    };
    const projectDimension = WIDGET_SELECTION_DIMENSIONS.find(
        (descriptor) => descriptor.dimension === "project",
    );
    applyWidgetDimensionSelection({
        ...projectDimension,
        tokens: ["PROJECT-A", "missing"],
        widgets: [alpha, beta],
        add: (item) => projectSelection.add(item.metadata.type),
        unknown: projectUnknown,
    });
    assert.deepEqual([...projectSelection], ["alpha"]);
    assert.deepEqual(projectUnknown.project, ["missing"]);
});

test("expands app selections and reports invalid app widget types", () => {
    const alpha = widget();
    const widgetsByType = new Map([["alpha", alpha]]);
    const selected = new Set();
    const matchedApps = new Map();
    const unknown = {
        domain: [],
        project: [],
        app: [],
        widgetGroup: [],
        widget: [],
    };
    const appErrors = [];
    applyAppSelection({
        tokens: ["demo", "unknown-app"],
        apps: [
            {
                folderId: "demo",
                id: "builtin:demo",
                slug: "demo",
                widgetTypes: ["alpha", "missing"],
            },
            {
                folderId: "empty",
                id: "builtin:empty",
                slug: "empty",
                widgetTypes: [],
            },
        ],
        widgetsByType,
        add: (item) => selected.add(item.metadata.type),
        matchedApps,
        unknown,
        appErrors,
    });
    assert.deepEqual([...selected], ["alpha"]);
    assert.deepEqual([...matchedApps.keys()], ["demo"]);
    assert.deepEqual(unknown.app, ["unknown-app"]);
    assert.deepEqual(appErrors, [
        'app "demo" references unknown widget type "missing".',
    ]);

    const emptySelection = new Set();
    applyAppSelection({
        tokens: ["empty"],
        apps: [
            {
                folderId: "empty",
                id: "builtin:empty",
                slug: "empty",
                widgetTypes: [],
            },
        ],
        widgetsByType,
        add: (item) => emptySelection.add(item.metadata.type),
        matchedApps,
        unknown,
        appErrors,
    });
    assert.deepEqual([...emptySelection], []);
    assert.deepEqual(appErrors, [
        'app "demo" references unknown widget type "missing".',
        'app "empty" has no workspace widget types.',
    ]);
});

test("collects problems in stable order and formats available values", () => {
    const unknown = {
        domain: ["missing-domain"],
        project: ["missing-project"],
        app: ["missing-app"],
        widgetGroup: ["missing-group"],
        widget: ["missing-widget"],
    };
    const problems = collectSelectionProblems({
        unknown,
        appErrors: ['app "demo" has no workspace widget types.'],
    });
    assert.deepEqual(problems, [
        "unknown domain selection: missing-domain",
        "unknown project selection: missing-project",
        "unknown app selection: missing-app",
        "unknown widget group selection: missing-group",
        "unknown widget selection: missing-widget",
        'app "demo" has no workspace widget types.',
    ]);
    const message = formatSelectionError(problems, {
        domains: [],
        projects: ["project-a"],
        apps: [],
        widgetGroups: ["examples"],
        widgets: ["alpha (nx: widgets-alpha, container: widgets_alpha, widget: alpha)"],
    });
    assert.match(message, /^Widget deployment selection failed:/);
    assert.match(message, /- unknown domain selection: missing-domain/);
    assert.match(message, /Available domains: \(none\)\./);
    assert.match(message, /Available projects: project-a\./);
    assert.match(message, /Available apps: \(none\)\./);
    assert.match(message, /Available widget groups: examples\./);
});
