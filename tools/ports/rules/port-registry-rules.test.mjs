import assert from "node:assert/strict";
import test from "node:test";
import {
    isPortInRange,
    isValidPort,
    portFromUrl,
    validatePortRegistry,
} from "./port-registry-rules.mjs";

test("validates port numbers and extracts ports from URLs", () => {
    for (const port of [1, 4200, 65535]) {
        assert.equal(isValidPort(port), true);
    }
    for (const port of [0, -1, 65536, 4201.5, "4201", null, undefined]) {
        assert.equal(isValidPort(port), false);
    }
    assert.equal(portFromUrl("http://localhost:4200/remoteEntry.js"), 4200);
    assert.equal(portFromUrl("http://localhost/path"), 0);
    assert.equal(portFromUrl("not a url"), NaN);
});

test("checks widget range membership for integer ports", () => {
    const widgetRange = { start: 4201, end: 4299 };
    assert.equal(isPortInRange(4201, widgetRange), true);
    assert.equal(isPortInRange(4299, widgetRange), true);
    assert.equal(isPortInRange(4200, widgetRange), false);
    assert.equal(isPortInRange(4300, widgetRange), false);
    assert.equal(isPortInRange(4201.5, widgetRange), false);
});

test("accepts a consistent port registry", () => {
    assert.deepEqual(
        validatePortRegistry({
            fixedEntries: [
                ["showcase", 4200],
                ["localWidgetHost", 4300],
            ],
            widgetRange: { start: 4201, end: 4299 },
        }),
        [],
    );
});

test("reports invalid registry ports, duplicates and ranges in order", () => {
    assert.deepEqual(
        validatePortRegistry({
            fixedEntries: [
                ["showcase", 4200],
                ["localWidgetHost", 4300],
                ["bad", 70000],
                ["duplicate", 4200],
            ],
            widgetRange: { start: 4299, end: 4201 },
        }),
        [
            'Port registry entry "bad" has invalid port "70000" in tools/ports/ports.json.',
            'Port 4200 is assigned to both "showcase" and "duplicate" in tools/ports/ports.json.',
            "Widget port range 4299-4201 is invalid in tools/ports/ports.json.",
        ],
    );
});

test("reports fixed ports that overlap the widget port range", () => {
    assert.deepEqual(
        validatePortRegistry({
            fixedEntries: [
                ["showcase", 4200],
                ["overlap", 4250],
            ],
            widgetRange: { start: 4201, end: 4299 },
        }),
        [
            'Reserved port 4250 for "overlap" overlaps the widget port range 4201-4299.',
        ],
    );
});
