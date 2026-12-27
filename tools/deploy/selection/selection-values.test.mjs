import assert from "node:assert/strict";
import test from "node:test";
import { isSelectionUnconstrained } from "../../shared/selection/selection-tokens.mjs";
import {
    appFolderId,
    appIdentifiers,
    buildAvailableSelectionValues,
    normalizeAppToken,
    normalizeSelectionTokens,
    normalizeWidgetSelection,
    sortWidgets,
} from "./selection-values.mjs";

test("normalizes selection tokens, aliases and unconstrained selectors", () => {
    assert.deepEqual(normalizeSelectionTokens(undefined), []);
    assert.deepEqual(normalizeSelectionTokens(null), []);
    assert.deepEqual(normalizeSelectionTokens(" a, b ,, "), ["a", "b"]);
    assert.deepEqual(normalizeSelectionTokens(["a,b", " c "]), ["a", "b", "c"]);
    assert.deepEqual(normalizeSelectionTokens(7), ["7"]);
    assert.deepEqual(
        normalizeWidgetSelection({
            domains: "investment-research, trading-execution",
            projects: ["order-execution"],
            apps: "research-workspace",
            widgetGroups: "issuer-research",
            widgets: "credit-ratings, security-search",
        }),
        {
            domain: ["investment-research", "trading-execution"],
            project: ["order-execution"],
            app: ["research-workspace"],
            widgetGroup: ["issuer-research"],
            widget: ["credit-ratings", "security-search"],
        },
    );
    assert.deepEqual(normalizeWidgetSelection({ widget_group: "group" }), {
        domain: [],
        project: [],
        app: [],
        widgetGroup: ["group"],
        widget: [],
    });
    assert.equal(isSelectionUnconstrained([]), true);
    assert.equal(isSelectionUnconstrained(["ALL"]), true);
    assert.equal(isSelectionUnconstrained(["*"]), true);
    assert.equal(isSelectionUnconstrained(["order-execution"]), false);
});

test("builds available selection values from widget and app identifiers", () => {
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
        {
            domainId: "core",
            projectId: "project-a",
            metadata: { type: "beta" },
            container: "widgets_beta",
            projectName: "widgets-beta",
            widgetName: "beta",
            widgetGroupDirectory: "examples",
        },
    ];
    const apps = [
        {
            folderId: "demo",
            id: "builtin:demo",
            slug: "demo-slug",
            workflowId: "demo-wf",
            widgetTypes: [],
        },
        {
            id: "builtin:second",
            slug: "second",
            widgetTypes: [],
        },
    ];
    assert.deepEqual(buildAvailableSelectionValues({ widgets, apps }), {
        domains: ["core"],
        projects: ["project-a"],
        apps: ["demo demo-slug builtin:demo", "second builtin:second"],
        widgetGroups: ["examples"],
        widgets: [
            "alpha (nx: widgets-alpha, container: widgets_alpha, widget: alpha)",
            "beta (nx: widgets-beta, container: widgets_beta, widget: beta)",
        ],
    });
});

test("normalizes app tokens and resolves app identifiers", () => {
    assert.equal(
        normalizeAppToken(" Configuration/Apps/Research-Workspace/ "),
        "research-workspace",
    );
    assert.equal(normalizeAppToken("builtin:Research-Workspace"), "builtin:research-workspace");
    const app = {
        folderId: "folder-id",
        id: "builtin:demo",
        slug: "demo-slug",
        workflowId: "workflow-id",
    };
    assert.equal(appFolderId(app), "folder-id");
    assert.equal(appFolderId({ workflowId: "workflow-id" }), "workflow-id");
    assert.deepEqual(appIdentifiers(app), [
        "folder-id",
        "demo-slug",
        "builtin:demo",
        "workflow-id",
    ]);
    assert.deepEqual(
        appIdentifiers({ slug: " slug ", id: "", workflowId: 7 }),
        [" slug "],
    );
});

test("sorts widgets by project then widget type without mutating input", () => {
    const widgets = [
        { projectId: "project-b", metadata: { type: "beta" } },
        { projectId: "project-a", metadata: { type: "zeta" } },
        { projectId: "project-a", metadata: { type: "alpha" } },
    ];
    assert.deepEqual(
        sortWidgets(widgets).map(
            (widget) => `${widget.projectId}-${widget.metadata.type}`,
        ),
        ["project-a-alpha", "project-a-zeta", "project-b-beta"],
    );
    assert.equal(widgets[0].projectId, "project-b");
});
