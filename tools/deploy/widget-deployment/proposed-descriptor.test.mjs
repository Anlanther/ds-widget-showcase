import assert from "node:assert/strict";
import test from "node:test";
import {
    buildDescriptorWidget,
    buildProposedReleaseDescriptor,
} from "./proposed-descriptor.mjs";

test("builds descriptor widgets from inventory metadata copies", () => {
    const metadata = {
        name: "Alpha",
        description: "Alpha widget",
        category: "analytics",
        tags: ["tag"],
        icon: "alpha",
        iconTone: "neutral",
        defaultCols: 4,
        defaultRows: 2,
        publishes: ["topic"],
        subscribes: ["other-topic"],
        hostContractRange: "^1.0.0",
        requiredSingletons: { "@scope/state": "^1.0.0" },
        stateSchemaVersion: 1,
        frame: { hideHeader: true, transparentBackground: true },
    };
    const descriptorWidget = buildDescriptorWidget({
        planWidget: {
            widgetType: "alpha",
            container: "widgets_alpha",
            version: "1.0.0",
        },
        projectId: "project-a",
        plannedRemoteEntry: "https://example.invalid/remoteEntry.js",
        digest: "sha256:abc",
        metadata,
    });
    assert.deepEqual(descriptorWidget, {
        widgetType: "alpha",
        container: "widgets_alpha",
        projectId: "project-a",
        version: "1.0.0",
        remoteEntry: "https://example.invalid/remoteEntry.js",
        digest: "sha256:abc",
        name: "Alpha",
        description: "Alpha widget",
        category: "analytics",
        tags: ["tag"],
        icon: "alpha",
        iconTone: "neutral",
        defaultCols: 4,
        defaultRows: 2,
        publishes: ["topic"],
        subscribes: ["other-topic"],
        hostContractRange: "^1.0.0",
        requiredSingletons: { "@scope/state": "^1.0.0" },
        stateSchemaVersion: 1,
        frame: { hideHeader: true, transparentBackground: true },
    });
    descriptorWidget.tags.push("mutated");
    descriptorWidget.publishes.push("mutated");
    descriptorWidget.subscribes.push("mutated");
    descriptorWidget.requiredSingletons["@scope/state"] = "mutated";
    descriptorWidget.frame.hideHeader = false;
    assert.deepEqual(metadata.tags, ["tag"]);
    assert.deepEqual(metadata.publishes, ["topic"]);
    assert.deepEqual(metadata.subscribes, ["other-topic"]);
    assert.equal(metadata.requiredSingletons["@scope/state"], "^1.0.0");
    assert.equal(metadata.frame.hideHeader, true);
});

test("builds proposed release descriptors with empty test evidence", () => {
    assert.deepEqual(
        buildProposedReleaseDescriptor({
            projectId: "project-a",
            releaseId: "project-a-1.0.0",
            buildCommit: "abcdef1",
            widgets: [{ widgetType: "alpha" }],
        }),
        {
            schemaVersion: 1,
            projectId: "project-a",
            releaseId: "project-a-1.0.0",
            buildCommit: "abcdef1",
            testEvidence: [],
            widgets: [{ widgetType: "alpha" }],
        },
    );
});
