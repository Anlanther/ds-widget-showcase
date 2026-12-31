import assert from "node:assert/strict";
import test from "node:test";
import { normalizeWorkspaceWidgets } from "./normalizers-workspace.mjs";

function widget(overrides = {}) {
    return {
        type: "core-grid",
        metadata: {
            uuid: "widget-1",
            name: "Core Grid",
            description: "Grid",
            tags: ["grid"],
        },
        icon: "grid",
        iconTone: "primary",
        layout: { x: 0, y: 0, cols: 4, rows: 4 },
        ...overrides,
    };
}

test("preserves optional placement frame config on workspace widgets", () => {
    const payload = {
        "app:core-dashboard:typical-dashboard": [
            widget({
                frame: { hideHeader: true, transparentBackground: true },
            }),
        ],
    };
    assert.deepEqual(normalizeWorkspaceWidgets(payload), payload);
    assert.deepEqual(
        normalizeWorkspaceWidgets({ "app:core-dashboard:typical-dashboard": [widget()] }),
        { "app:core-dashboard:typical-dashboard": [widget()] },
    );
});

test("rejects malformed placement frame config", () => {
    for (const frame of [
        null,
        "hideHeader",
        [],
        { hideHeader: "yes" },
        { transparentBackground: 1 },
        { unknown: true },
    ]) {
        assert.throws(
            () =>
                normalizeWorkspaceWidgets({
                    "app:core-dashboard:typical-dashboard": [widget({ frame })],
                }),
            /Workspace "app:core-dashboard:typical-dashboard" contains invalid widget data\./,
            JSON.stringify(frame),
        );
    }
});
