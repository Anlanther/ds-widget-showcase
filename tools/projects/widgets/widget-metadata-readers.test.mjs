import assert from "node:assert/strict";
import test from "node:test";
import { readMetadataSource } from "./widget-metadata-readers.mjs";

test("reads raw metadata from a typed object literal", () => {
    const metadata = readMetadataSource(
        "demo.metadata.ts",
        `export const DEMO_WIDGET_METADATA = {
    type: "demo",
    name: "Demo",
    description: "Demo widget.",
    category: "Core",
    tags: ["demo"],
    icon: "grid",
    iconTone: "primary",
    defaultCols: 3,
    defaultRows: 2,
    publishes: ["demo.selected.v1"],
    subscribes: ["demo.refreshed.v1"],
    hostContractRange: "^1.0.0",
    requiredSingletons: { "@angular/core": "~22.3.0", rxjs: "~7.8.0" },
    stateSchemaVersion: 2,
    frame: { hideHeader: true, transparentBackground: false },
};`,
    );
    assert.deepEqual(metadata, {
        type: "demo",
        name: "Demo",
        description: "Demo widget.",
        category: "Core",
        tags: ["demo"],
        icon: "grid",
        iconTone: "primary",
        defaultCols: 3,
        defaultRows: 2,
        publishes: ["demo.selected.v1"],
        subscribes: ["demo.refreshed.v1"],
        hostContractRange: "^1.0.0",
        requiredSingletons: { "@angular/core": "~22.3.0", rxjs: "~7.8.0" },
        stateSchemaVersion: 2,
        frame: { hideHeader: true, transparentBackground: false },
    });
});

test("returns undefined without an object literal with a string type", () => {
    assert.equal(
        readMetadataSource("demo.metadata.ts", "export const VALUE = {};"),
        undefined,
    );
    assert.equal(
        readMetadataSource(
            "demo.metadata.ts",
            'export const VALUE = { type: "" };',
        ),
        undefined,
    );
});

test("marks non-literal values as null", () => {
    const metadata = readMetadataSource(
        "demo.metadata.ts",
        `export const DEMO_WIDGET_METADATA = {
    type: "demo",
    name: NAME,
    tags: ["demo", 1],
    defaultCols: "2",
    requiredSingletons: { shared: DEFAULT_RANGE },
};`,
    );
    assert.deepEqual(metadata, {
        type: "demo",
        name: null,
        description: undefined,
        category: undefined,
        tags: null,
        icon: undefined,
        iconTone: undefined,
        defaultCols: null,
        defaultRows: undefined,
        publishes: undefined,
        subscribes: undefined,
        hostContractRange: undefined,
        requiredSingletons: null,
        stateSchemaVersion: undefined,
        frame: undefined,
    });
});

test("marks malformed frame configs as null and accepts boolean pairs", () => {
    const malformed = readMetadataSource(
        "demo.metadata.ts",
        `export const DEMO_WIDGET_METADATA = {
    type: "demo",
    frame: { hideHeader: "yes", transparentBackground: false },
};`,
    );
    assert.equal(malformed.frame, null);
    const unknownKey = readMetadataSource(
        "demo.metadata.ts",
        `export const DEMO_WIDGET_METADATA = {
    type: "demo",
    frame: { hideHeader: true, other: false },
};`,
    );
    assert.equal(unknownKey.frame, null);
    const nonObject = readMetadataSource(
        "demo.metadata.ts",
        `export const DEMO_WIDGET_METADATA = {
    type: "demo",
    frame: FRAME_CONFIG,
};`,
    );
    assert.equal(nonObject.frame, null);
    const valid = readMetadataSource(
        "demo.metadata.ts",
        `export const DEMO_WIDGET_METADATA = {
    type: "demo",
    frame: { "hideHeader": false, transparentBackground: true },
};`,
    );
    assert.deepEqual(valid.frame, {
        hideHeader: false,
        transparentBackground: true,
    });
});

test("accepts template literals and identifier record keys", () => {
    const metadata = readMetadataSource(
        "demo.metadata.ts",
        `export const DEMO_WIDGET_METADATA = {
    type: \`demo\`,
    name: \`Demo\`,
    tags: [\`demo\`],
    requiredSingletons: { shared: \`^1.0.0\` },
};`,
    );
    assert.equal(metadata.type, "demo");
    assert.equal(metadata.name, "Demo");
    assert.deepEqual(metadata.tags, ["demo"]);
    assert.deepEqual(metadata.requiredSingletons, { shared: "^1.0.0" });
});
