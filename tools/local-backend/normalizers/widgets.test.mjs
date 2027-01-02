import assert from "node:assert/strict";
import test from "node:test";
import { pruneUserStateForRemoval } from "../catalog/route-helpers.mjs";
import {
    normalizeUserState,
    defaultUserState,
} from "../state/normalization.mjs";
import { normalizeWidgetCollapse } from "./widgets.mjs";

test("accepts a map of widget types to booleans", () => {
    assert.deepEqual(
        normalizeWidgetCollapse({
            "chart-demo": true,
            "grid-demo": false,
        }),
        {
            "chart-demo": true,
            "grid-demo": false,
        },
    );
});

test("rejects non-object payloads", () => {
    assert.throws(() => normalizeWidgetCollapse([]), /must be an object/);
    assert.throws(() => normalizeWidgetCollapse(null), /must be an object/);
    assert.throws(
        () => normalizeWidgetCollapse("chart-demo"),
        /must be an object/,
    );
});

test("rejects invalid keys and values", () => {
    assert.throws(
        () => normalizeWidgetCollapse({ "": true }),
        /non-empty strings/,
    );
    assert.throws(
        () => normalizeWidgetCollapse({ ["x".repeat(129)]: true }),
        /up to 128 characters/,
    );
    assert.throws(
        () => normalizeWidgetCollapse({ "chart-demo": "yes" }),
        /must be a boolean/,
    );
});

test("rejects payloads over the entry limit", () => {
    const payload = {};
    for (let index = 0; index < 501; index += 1) {
        payload[`widget-${index}`] = true;
    }
    assert.throws(
        () => normalizeWidgetCollapse(payload),
        /must not exceed 500 entries/,
    );
});

test("defaults and normalizes user collapse state", () => {
    assert.deepEqual(defaultUserState().widgetCollapse, {});
    const normalized = normalizeUserState({
        widgetCollapse: { "chart-demo": true },
    });
    assert.deepEqual(normalized.state.widgetCollapse, {
        "chart-demo": true,
    });
    const missing = normalizeUserState({});
    assert.deepEqual(missing.state.widgetCollapse, {});
});

test("catalog removal keeps type-scoped collapse preferences", () => {
    const state = {
        users: {
            alice: {
                widgetCollapse: {
                    "chart-demo": true,
                    "grid-demo": true,
                },
            },
        },
    };
    pruneUserStateForRemoval(state, {
        appId: "app:core-dashboard",
        workspaceIds: ["app:core-dashboard:typical-dashboard"],
    });
    assert.deepEqual(state.users.alice.widgetCollapse, {
        "chart-demo": true,
        "grid-demo": true,
    });
});
