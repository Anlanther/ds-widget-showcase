import assert from "node:assert/strict";
import path from "node:path";
import test from "node:test";
import {
    DEFAULT_MOCK_ORIGIN,
    MOCK_OUTPUT_ROOT,
    plannedWidgetAssetBaseUrl,
    plannedWidgetRemoteEntry,
    resolveMockOrigin,
    resolveWidgetEnvironment,
    WIDGET_DEPLOY_ENVIRONMENTS,
} from "./widget-environment-profiles.mjs";

test("mock environment profile uses the non-routable mock origin and supports override", () => {
    assert.deepEqual(WIDGET_DEPLOY_ENVIRONMENTS, [
        "mock",
        "preview",
        "development",
        "production",
    ]);
    assert.equal(resolveMockOrigin({}), DEFAULT_MOCK_ORIGIN);
    const profile = resolveWidgetEnvironment({
        environment: "mock",
        env: {},
        workspaceRoot: "/workspace",
    });
    assert.equal(profile.environment, "mock");
    assert.equal(profile.publisher, "mock");
    assert.equal(profile.implemented, true);
    assert.equal(profile.origin, DEFAULT_MOCK_ORIGIN);
    assert.equal(
        profile.plannedRemoteEntry({
            projectId: "issuer-research",
            widgetType: "credit-ratings",
            version: "1.0.0",
        }),
        "https://widgets.mock.invalid/widgets/mock/issuer-research/credit-ratings/1.0.0/remoteEntry.js",
    );
    assert.equal(
        resolveMockOrigin({ WIDGETS_MOCK_ORIGIN: "https://mock.example.test/" }),
        "https://mock.example.test",
    );
    assert.throws(
        () => resolveMockOrigin({ WIDGETS_MOCK_ORIGIN: "not-an-origin" }),
        /WIDGETS_MOCK_ORIGIN must be an origin/,
    );
});

test("mock environment profile records relative and resolved mock output roots", () => {
    const profile = resolveWidgetEnvironment({
        environment: "mock",
        env: {},
        workspaceRoot: "/workspace",
    });
    assert.equal(profile.outputRootRelative, MOCK_OUTPUT_ROOT);
    assert.equal(
        profile.mockOutputRoot,
        path.resolve("/workspace", MOCK_OUTPUT_ROOT),
    );
    assert.equal(
        profile.plannedAssetBaseUrl({
            projectId: "issuer-research",
            widgetType: "credit-ratings",
            version: "1.0.0",
        }),
        "https://widgets.mock.invalid/widgets/mock/issuer-research/credit-ratings/1.0.0/",
    );
    assert.equal(
        plannedWidgetAssetBaseUrl({
            origin: "https://example.test",
            environment: "preview",
            projectId: "project-a",
            widgetType: "widget-a",
            version: "2.0.0",
        }),
        "https://example.test/widgets/preview/project-a/widget-a/2.0.0/",
    );
    assert.equal(
        plannedWidgetRemoteEntry({
            origin: "https://example.test",
            environment: "preview",
            projectId: "project-a",
            widgetType: "widget-a",
            version: "2.0.0",
        }),
        "https://example.test/widgets/preview/project-a/widget-a/2.0.0/remoteEntry.js",
    );
});

test("unimplemented environments expose adapter metadata and production gate flags", () => {
    const preview = resolveWidgetEnvironment({
        environment: "preview",
        env: {},
    });
    assert.equal(preview.environment, "preview");
    assert.equal(preview.publisher, null);
    assert.equal(preview.implemented, false);
    assert.equal(preview.origin, null);
    assert.equal(preview.requiresProjectEnvironmentSupport, true);
    assert.equal(preview.requiresLaunchGates, false);
    assert.equal(
        preview.adapterError,
        'Widget deployment environment "preview" is not configured. Only the "mock" environment is implemented today. Implement the "preview" adapter in tools/deploy/widget-environments.mjs and tools/deploy/deploy-widgets.mjs before deploying real widget assets.',
    );
    assert.equal(
        resolveWidgetEnvironment({ environment: "production", env: {} })
            .requiresLaunchGates,
        true,
    );
});

test("unknown widget deployment environments are rejected with the available list", () => {
    assert.throws(
        () => resolveWidgetEnvironment({ environment: "staging", env: {} }),
        /Unknown widget deployment environment "staging"\. Expected one of: mock, preview, development, production\./,
    );
});
