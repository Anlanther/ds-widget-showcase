import assert from "node:assert/strict";
import test from "node:test";
import { validateInventoryAlignment } from "./widget-inventory-rules.mjs";

function widget() {
    return {
        projectId: "issuer-research",
        container: "widgets_credit_ratings",
        metadata: {
            type: "credit-ratings",
            name: "Credit Ratings",
            description: "Description",
            category: "Research",
            icon: "target",
            iconTone: "primary",
            defaultCols: 4,
            defaultRows: 3,
            hostContractRange: "^1.0.0",
            stateSchemaVersion: 1,
            tags: ["risk"],
            publishes: ["risk.updated.v1"],
            subscribes: [],
            requiredSingletons: { "@angular/core": "^22.0.0" },
            frame: { hideHeader: false, transparentBackground: true },
        },
    };
}

function entry() {
    return {
        projectId: "issuer-research",
        container: "widgets_credit_ratings",
        name: "Credit Ratings",
        description: "Description",
        category: "Research",
        icon: "target",
        iconTone: "primary",
        defaultCols: 4,
        defaultRows: 3,
        hostContractRange: "^1.0.0",
        stateSchemaVersion: 1,
        tags: ["risk"],
        publishes: ["risk.updated.v1"],
        subscribes: [],
        requiredSingletons: { "@angular/core": "^22.0.0" },
        frame: { hideHeader: false, transparentBackground: true },
    };
}

test("validates widget entry alignment with inventory metadata and message catalog", () => {
    const inventory = {
        widgets: [widget()],
        messageWireValues: ["risk.updated.v1"],
    };
    assert.deepEqual(
        validateInventoryAlignment(entry(), {
            projectId: "issuer-research",
            widgetType: "credit-ratings",
            container: "widgets_credit_ratings",
            registry: new Map([["issuer-research", {}]]),
            inventory,
        }),
        [],
    );

    const mismatchedEntry = {
        ...entry(),
        container: "other_container",
        projectId: "other-project",
        name: "Wrong",
        tags: ["other"],
        publishes: ["unknown.v1"],
        frame: { hideHeader: true, transparentBackground: false },
    };
    const errors = validateInventoryAlignment(mismatchedEntry, {
        projectId: "other-project",
        widgetType: "credit-ratings",
        container: "other_container",
        registry: new Map(),
        inventory,
    });
    for (const expected of [
        'projectId "other-project" is not registered in configuration/projects.',
        'container must match the inventory container "widgets_credit_ratings".',
        'projectId must match the widget inventory owner "issuer-research".',
        'widget entry name must match widget metadata ("Credit Ratings").',
        "widget entry tags must match widget metadata.",
        "widget entry publishes must match widget metadata.",
        "widget entry frame must match widget metadata.",
        'message "unknown.v1" is not in the interop message catalog.',
    ]) {
        assert.ok(errors.includes(expected), expected);
    }
});
