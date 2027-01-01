import assert from "node:assert/strict";
import test from "node:test";
import {
    validateDesignSystemProject,
    validateManifestSync,
    validatePortRegistry,
    validateShowcaseProject,
    validateWidgetPorts,
} from "../lib/checks.mjs";

test("reports duplicate and overlapping registry ports", () => {
    assert.deepEqual(validatePortRegistry([["showcase", 4200]]), []);
    assert.deepEqual(
        validatePortRegistry([
            ["showcase", 4200],
            ["duplicate", 4200],
            ["inRange", 4201],
        ]),
        [
            'Port 4200 is assigned to both "showcase" and "duplicate" in tools/ports/ports.json.',
            'Reserved port 4201 for "inRange" overlaps the widget port range 4201-4299.',
        ],
    );
});

test("validates widget ports against the widget range", () => {
    assert.deepEqual(validateWidgetPorts([{ project: "alpha", port: 4201 }]), []);
    assert.deepEqual(validateWidgetPorts([{ project: "bad", port: 4300 }]), [
        'Widget "bad" uses port 4300, outside the widget port range 4201-4299.',
    ]);
});

test("reports an out-of-sync development manifest", () => {
    const expected = { widgets_alpha: "http://localhost:4201/remoteEntry.js" };
    assert.deepEqual(validateManifestSync(expected, expected), []);
    assert.equal(validateManifestSync({}, expected).length, 1);
});

test("reports project port mismatches", () => {
    const showcase = {
        targets: {
            "serve-static": { options: { port: 4200 } },
            local: {
                options: {
                    env: {
                        SHOWCASE_LOCAL_WIDGET_SERVER: "http://localhost:4300",
                        SHOWCASE_LOCAL_BACKEND: "http://localhost:4400",
                    },
                },
            },
        },
    };
    assert.deepEqual(validateShowcaseProject(showcase), []);
    assert.equal(validateShowcaseProject({ targets: {} }).length, 3);
    assert.deepEqual(
        validateDesignSystemProject({
            targets: { storybook: { options: { port: 4500 } } },
        }),
        [],
    );
    assert.equal(validateDesignSystemProject({ targets: {} }).length, 1);
});
