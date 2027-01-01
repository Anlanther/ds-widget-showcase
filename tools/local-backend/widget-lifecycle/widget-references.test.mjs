import assert from "node:assert/strict";
import test from "node:test";
import {
    findCatalogueEntry,
    retirementBlockers,
    savedPlacements,
} from "./widget-references.mjs";

test("saved placements count users and ignore malformed workspace records", () => {
    const state = {
        users: {
            alice: {
                workspaceWidgets: {
                    "app:one:main": [{ type: "alpha" }, { type: "alpha" }],
                    "app:one:other": [{ type: "beta" }],
                },
            },
            bob: {
                workspaceWidgets: {
                    "app:two:main": "not-an-array",
                },
            },
            carol: {
                workspaceWidgets: {
                    "app:three:main": [{ type: "alpha" }, { type: "beta" }],
                },
            },
            invalid: "not-a-record",
        },
    };
    assert.deepEqual(savedPlacements(state, "alpha"), {
        placements: 3,
        users: 2,
    });
    assert.deepEqual(savedPlacements({}, "alpha"), {
        placements: 0,
        users: 0,
    });
});

test("retirement blockers reflect lifecycle, release, saved and usage state", () => {
    const blockers = retirementBlockers({
        lifecycle: { status: "active" },
        catalogueEntry: { version: "1.0.0" },
        saved: { placements: 1, users: 1 },
        usage: { activeUsers: 3 },
    });
    assert.deepEqual(blockers, [
        "Lifecycle status is still active or experimental.",
        "An active release is still published in the selected environment (1.0.0).",
        "1 saved user placement still use the widget.",
        "3 active users recorded in the selected environment.",
    ]);
    assert.deepEqual(
        retirementBlockers({
            lifecycle: { status: "retired" },
            catalogueEntry: undefined,
            saved: { placements: 0, users: 0 },
            usage: { activeUsers: 1 },
        }),
        ["1 active user recorded in the selected environment."],
    );
    assert.deepEqual(
        retirementBlockers({
            lifecycle: { status: "deprecated" },
            catalogueEntry: undefined,
            saved: { placements: 0, users: 0 },
            usage: { activeUsers: 0 },
        }),
        [],
    );
});

test("finds a catalogue entry for the requested environment", () => {
    const state = {
        catalogues: {
            snapshots: {
                development: { entries: [{ widgetType: "alpha" }] },
            },
        },
    };
    assert.deepEqual(findCatalogueEntry(state, "development", "alpha"), {
        widgetType: "alpha",
    });
    assert.equal(findCatalogueEntry(state, "development", "beta"), undefined);
    assert.equal(findCatalogueEntry(state, "preview", "alpha"), undefined);
    assert.equal(findCatalogueEntry({}, "development", "alpha"), undefined);
});
