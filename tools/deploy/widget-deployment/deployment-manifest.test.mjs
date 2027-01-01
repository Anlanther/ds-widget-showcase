import assert from "node:assert/strict";
import test from "node:test";
import {
    buildDeploymentManifest,
    buildWidgetManifestEntry,
} from "./deployment-manifest.mjs";
import { formatDeployedProjectSummary } from "./deployment-summary.mjs";

test("builds widget manifest entries with widget name fallbacks", () => {
    const planWidget = {
        widgetType: "alpha",
        widgetName: "plan-alpha",
        nxProjectName: "widgets-alpha",
        container: "widgets_alpha",
        widgetGroup: "examples",
        domainId: "core",
        sourceDirectory: "apps/widgets/core/examples/alpha",
        buildOutputPath: "dist/apps/widgets/alpha/browser",
        version: "1.0.0",
        proposedReleaseId: "project-a-1.0.0",
    };
    const project = { releaseId: "fallback-release" };
    const inventoryWidget = { widgetName: "inventory-alpha" };
    assert.deepEqual(
        buildWidgetManifestEntry({
            planWidget,
            inventoryWidget,
            project,
            digest: "sha256:abc",
            plannedAssetBaseUrl: "https://example.invalid/assets/",
            plannedRemoteEntry: "https://example.invalid/assets/remoteEntry.js",
            stagedDirectory: "dist/out/widgets/alpha/1.0.0",
        }),
        {
            widgetType: "alpha",
            widgetName: "inventory-alpha",
            nxProjectName: "widgets-alpha",
            container: "widgets_alpha",
            widgetGroup: "examples",
            domainId: "core",
            sourceDirectory: "apps/widgets/core/examples/alpha",
            buildOutputPath: "dist/apps/widgets/alpha/browser",
            version: "1.0.0",
            releaseId: "project-a-1.0.0",
            digest: "sha256:abc",
            plannedAssetBaseUrl: "https://example.invalid/assets/",
            plannedRemoteEntry: "https://example.invalid/assets/remoteEntry.js",
            stagedDirectory: "dist/out/widgets/alpha/1.0.0",
        },
    );
    const fallbackEntry = buildWidgetManifestEntry({
        planWidget: { ...planWidget, proposedReleaseId: undefined },
        inventoryWidget: {},
        project,
        digest: "sha256:def",
        plannedAssetBaseUrl: "https://example.invalid/assets/",
        plannedRemoteEntry: "https://example.invalid/assets/remoteEntry.js",
        stagedDirectory: "dist/out/widgets/alpha/1.0.0",
    });
    assert.equal(fallbackEntry.widgetName, "plan-alpha");
    assert.equal(fallbackEntry.releaseId, "fallback-release");
    const typeFallbackEntry = buildWidgetManifestEntry({
        planWidget: { ...planWidget, widgetName: undefined },
        inventoryWidget: {},
        project,
        digest: "sha256:ghi",
        plannedAssetBaseUrl: "https://example.invalid/assets/",
        plannedRemoteEntry: "https://example.invalid/assets/remoteEntry.js",
        stagedDirectory: "dist/out/widgets/alpha/1.0.0",
    });
    assert.equal(typeFallbackEntry.widgetName, "alpha");
});

test("builds deployment manifests with project defaults and run metadata", () => {
    const manifest = buildDeploymentManifest({
        plan: { version: "1.0.0", reason: "Reason" },
        project: {
            projectId: "project-a",
            domainId: "core",
            releaseId: "project-a-1.0.0",
            requiredIntegrationSuites: ["tests/alpha.spec.ts"],
        },
        environment: "mock",
        profile: {
            publisher: "mock",
            origin: "https://widgets.mock.invalid",
        },
        buildCommit: "abcdef1",
        generatedAt: "2026-12-27T00:00:00.000Z",
        run: { runId: "123" },
        outputDirectory: "dist/widgets-deploy/mock/project-a",
        proposedReleaseDescriptor:
            "dist/widgets-deploy/mock/project-a/proposed-release.json",
        widgets: [],
    });
    assert.deepEqual(manifest, {
        schemaVersion: 1,
        environment: "mock",
        publisher: "mock",
        projectId: "project-a",
        domainId: "core",
        releaseId: "project-a-1.0.0",
        version: "1.0.0",
        buildCommit: "abcdef1",
        generatedAt: "2026-12-27T00:00:00.000Z",
        reason: "Reason",
        requiredIntegrationSuites: ["tests/alpha.spec.ts"],
        run: { runId: "123" },
        destination: {
            environment: "mock",
            publisher: "mock",
            origin: "https://widgets.mock.invalid",
            assetPathPrefix: "/widgets/mock/",
            outputDirectory: "dist/widgets-deploy/mock/project-a",
            proposedReleaseDescriptor:
                "dist/widgets-deploy/mock/project-a/proposed-release.json",
        },
        widgets: [],
    });
});

test("formats deployed summaries with escaped cells and none fallbacks", () => {
    const summary = formatDeployedProjectSummary({
        manifest: {
            environment: "mock",
            publisher: "mock",
            projectId: "p|1",
            releaseId: "r|1",
            version: "1.0.0",
            buildCommit: "abcdef1",
            reason: "",
            destination: {
                origin: "https://example.invalid",
                outputDirectory: "dist/out",
                proposedReleaseDescriptor: "dist/out/proposed-release.json",
            },
            requiredIntegrationSuites: [],
            widgets: [
                {
                    widgetType: "w|1",
                    nxProjectName: "nx|1",
                    container: "c|1",
                    version: "1.0.0",
                    digest: "sha256:abc",
                    plannedRemoteEntry: "https://example.invalid/r.js",
                },
            ],
        },
    });
    assert.match(summary, /### Widgets deployed to mock: p\|1/);
    assert.match(summary, /- Reason: \(none\)/);
    assert.match(summary, /- Required integration suites: \(none\)/);
    assert.match(summary, /\| w\\\|1 \| nx\\\|1 \| c\\\|1 \|/);
});
