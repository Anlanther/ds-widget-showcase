import assert from "node:assert/strict";
import test from "node:test";
import {
    DEFAULT_MOCK_ORIGIN,
    MOCK_ENVIRONMENT,
    MOCK_ORIGIN_ENV,
    MOCK_OUTPUT_ROOT,
    plannedWidgetAssetBaseUrl,
    plannedWidgetRemoteEntry,
    resolveMockOrigin,
} from "./mock-widget-environment.mjs";

test("mock environment uses the non-routable origin and supports override", () => {
    assert.equal(MOCK_ENVIRONMENT, "mock");
    assert.equal(MOCK_ORIGIN_ENV, "WIDGETS_MOCK_ORIGIN");
    assert.equal(MOCK_OUTPUT_ROOT, "dist/widgets-deploy/mock");
    assert.equal(resolveMockOrigin({}), DEFAULT_MOCK_ORIGIN);
    assert.equal(
        resolveMockOrigin({
            WIDGETS_MOCK_ORIGIN: "https://mock.example.test/",
        }),
        "https://mock.example.test",
    );
    assert.throws(
        () => resolveMockOrigin({ WIDGETS_MOCK_ORIGIN: "not-an-origin" }),
        /WIDGETS_MOCK_ORIGIN must be an origin/,
    );
});

test("builds mock asset base URLs and remote entries", () => {
    const options = {
        origin: "https://example.test",
        environment: "mock",
        projectId: "project-a",
        widgetType: "widget-a",
        version: "2.0.0",
    };
    assert.equal(
        plannedWidgetAssetBaseUrl(options),
        "https://example.test/widgets/mock/project-a/widget-a/2.0.0/",
    );
    assert.equal(
        plannedWidgetRemoteEntry(options),
        "https://example.test/widgets/mock/project-a/widget-a/2.0.0/remoteEntry.js",
    );
});
