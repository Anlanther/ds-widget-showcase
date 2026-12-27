import assert from "node:assert/strict";
import test from "node:test";
import {
    applyMetadataDefaults,
    validateMetadataLiterals,
} from "./widget-metadata-rules.mjs";

test("validates literal fields in rule order", () => {
    assert.equal(validateMetadataLiterals({}), undefined);
    assert.equal(
        validateMetadataLiterals({
            name: "Demo",
            description: "Demo widget.",
            category: "Core",
            icon: "grid",
            iconTone: "primary",
            defaultCols: 2,
            defaultRows: 2,
            tags: [],
            publishes: [],
            subscribes: [],
            hostContractRange: "^2.0.0",
            requiredSingletons: {},
            stateSchemaVersion: 1,
            frame: { hideHeader: false, transparentBackground: false },
        }),
        undefined,
    );
    assert.equal(
        validateMetadataLiterals({
            name: null,
            defaultCols: null,
            tags: null,
        }),
        "name, description, category, icon, and iconTone must be string literals.",
    );
    assert.equal(
        validateMetadataLiterals({
            description: "Demo widget.",
            defaultRows: null,
            tags: null,
        }),
        "defaultCols and defaultRows must be numeric literals.",
    );
    assert.equal(
        validateMetadataLiterals({
            defaultCols: 2,
            requiredSingletons: null,
        }),
        "tags, publishes, subscribes, hostContractRange, requiredSingletons, and stateSchemaVersion must use literal values when present.",
    );
    assert.equal(
        validateMetadataLiterals({
            defaultCols: 2,
            frame: null,
        }),
        "frame must be an object of boolean hideHeader and transparentBackground literals when present.",
    );
});

test("applies defaults without replacing provided values", () => {
    assert.deepEqual(
        applyMetadataDefaults({
            type: "demo",
            name: "Demo",
            description: "Demo widget.",
            category: "Core",
            icon: "grid",
            iconTone: "primary",
            defaultCols: 2,
            defaultRows: 2,
        }),
        {
            type: "demo",
            name: "Demo",
            description: "Demo widget.",
            category: "Core",
            icon: "grid",
            iconTone: "primary",
            defaultCols: 2,
            defaultRows: 2,
            tags: [],
            publishes: [],
            subscribes: [],
            hostContractRange: "^2.0.0",
            requiredSingletons: {},
            stateSchemaVersion: 1,
            frame: {
                hideHeader: false,
                transparentBackground: false,
            },
        },
    );
    const provided = {
        type: "demo",
        tags: ["demo"],
        publishes: ["demo.selected.v1"],
        subscribes: ["demo.refreshed.v1"],
        hostContractRange: "^2.0.0",
        requiredSingletons: { rxjs: "~7.8.0" },
        stateSchemaVersion: 2,
        frame: { hideHeader: true, transparentBackground: false },
    };
    const result = applyMetadataDefaults(provided);
    assert.deepEqual(result.tags, ["demo"]);
    assert.deepEqual(result.publishes, ["demo.selected.v1"]);
    assert.deepEqual(result.subscribes, ["demo.refreshed.v1"]);
    assert.equal(result.hostContractRange, "^2.0.0");
    assert.deepEqual(result.requiredSingletons, { rxjs: "~7.8.0" });
    assert.equal(result.stateSchemaVersion, 2);
    assert.deepEqual(result.frame, {
        hideHeader: true,
        transparentBackground: false,
    });
});
