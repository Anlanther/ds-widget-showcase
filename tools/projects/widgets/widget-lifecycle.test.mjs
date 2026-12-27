import assert from "node:assert/strict";
import test from "node:test";
import { readDomainGroupRegistry } from "../domain-groups.mjs";
import { loadWorkspaceInventory } from "../widget-inventory.mjs";
import {
    readWidgetLifecycleRegistry,
    validateWidgetLifecycle,
    validateWidgetLifecycleRecord,
} from "./widget-lifecycle.mjs";

test("workspace widget groups and lifecycle records are complete", () => {
    const inventory = loadWorkspaceInventory();
    const groups = readDomainGroupRegistry();
    const lifecycle = readWidgetLifecycleRegistry();
    assert.deepEqual(inventory.errors, []);
    assert.deepEqual(groups.errors, []);
    assert.deepEqual(lifecycle.errors, []);
    assert.deepEqual(validateWidgetLifecycle(inventory, lifecycle.records), []);
    assert.equal(lifecycle.records.size, inventory.widgets.length);
});

test("active lifecycle records require a review date", () => {
    const record = {
        schemaVersion: 1,
        widgetType: "alpha",
        lifecycle: { status: "active" },
    };
    assert.deepEqual(validateWidgetLifecycleRecord(record, "alpha.json"), [
        "lifecycle.reviewBy is required unless the widget is retired.",
    ]);
    record.lifecycle.reviewBy = "2027-12-31";
    assert.deepEqual(validateWidgetLifecycleRecord(record, "alpha.json"), []);
});

test("deprecated records require a valid disposition target", () => {
    const record = {
        schemaVersion: 1,
        widgetType: "alpha",
        lifecycle: {
            status: "deprecated",
            reviewBy: "2027-12-31",
            disposition: { kind: "merge", targetWidgetType: "beta" },
        },
    };
    assert.deepEqual(validateWidgetLifecycleRecord(record, "alpha.json"), []);
    record.lifecycle.disposition = { kind: "replace" };
    assert.ok(
        validateWidgetLifecycleRecord(record, "alpha.json").some((error) =>
            error.includes("targetWidgetType"),
        ),
    );
});

test("lifecycle validation rejects missing records and terminal targets", () => {
    const inventory = {
        widgets: [
            { metadata: { type: "alpha" } },
            { metadata: { type: "beta" } },
        ],
    };
    const records = new Map([
        [
            "alpha",
            {
                lifecycle: {
                    status: "deprecated",
                    disposition: { kind: "replace", targetWidgetType: "beta" },
                },
            },
        ],
        [
            "beta",
            {
                lifecycle: {
                    status: "retired",
                    disposition: { kind: "remove" },
                },
            },
        ],
    ]);
    const errors = validateWidgetLifecycle(inventory, records);
    assert.ok(errors.some((error) => error.includes("must be active or experimental")));
    records.delete("beta");
    const missingErrors = validateWidgetLifecycle(inventory, records);
    assert.ok(
        missingErrors.some((error) => error.includes("has no configuration/widgets/beta.json")),
    );
});
