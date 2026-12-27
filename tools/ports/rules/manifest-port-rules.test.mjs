import assert from "node:assert/strict";
import test from "node:test";
import {
    validateManifestCoverage,
    validateManifestEntries,
    validateManifestSync,
    validateWidgetPorts,
} from "./manifest-port-rules.mjs";

const widgetRange = { start: 4201, end: 4299 };
const reservedPorts = new Set([4200, 4300, 4400]);
const isReservedPort = (port) => reservedPorts.has(port);

function widget(project, container, port) {
    return { project, container, port };
}

test("accepts valid widget inventory ports", () => {
    assert.deepEqual(
        validateWidgetPorts([widget("alpha", "widgets_alpha", 4201)], {
            widgetRange,
            isReservedPort,
        }),
        [],
    );
});

test("reports widget port errors in inventory order", () => {
    const widgets = [
        widget("invalid", "widgets_invalid", 0),
        widget("outside", "widgets_outside", 4300),
        widget("first", "widgets_first", 4201),
        widget("duplicate", "widgets_duplicate", 4201),
    ];
    assert.deepEqual(
        validateWidgetPorts(widgets, { widgetRange, isReservedPort }),
        [
            'Widget "invalid" has invalid dev server port "0".',
            'Widget "outside" uses port 4300, outside the widget port range 4201-4299.',
            'Widget "outside" uses reserved port 4300.',
            'Widgets "first" and "duplicate" both use port 4201.',
        ],
    );
});

test("accepts a valid manifest", () => {
    const widgets = [widget("alpha", "widgets_alpha", 4201)];
    const manifest = {
        widgets_alpha: "http://localhost:4201/remoteEntry.js",
    };
    assert.deepEqual(
        validateManifestEntries(manifest, widgets, {
            widgetRange,
            isReservedPort,
        }),
        [],
    );
});

test("reports manifest entry errors in manifest order", () => {
    const widgets = [widget("alpha", "widgets_alpha", 4201)];
    const manifest = {
        "bad-url": "http://localhost/remoteEntry.js",
        outside: "http://localhost:4300/remoteEntry.js",
        widgets_alpha: "http://localhost:4202/remoteEntry.js",
        shared: "http://localhost:4202/remoteEntry.js",
    };
    assert.deepEqual(
        validateManifestEntries(manifest, widgets, {
            widgetRange,
            isReservedPort,
        }),
        [
            'Manifest entry "bad-url" has an invalid localhost port in "http://localhost/remoteEntry.js".',
            'Manifest entry "outside" uses port 4300, outside the widget port range 4201-4299.',
            'Manifest entry "outside" uses reserved port 4300.',
            'Manifest entry "outside" has no matching widget under apps/widgets.',
            'Manifest entry "widgets_alpha" uses port 4202, but its rspack.config.ts devServer port is 4201.',
            'Manifest entries "widgets_alpha" and "shared" both use port 4202.',
            'Manifest entry "shared" has no matching widget under apps/widgets.',
        ],
    );
});

test("reports widgets missing from the manifest", () => {
    const widgets = [
        widget("alpha", "widgets_alpha", 4201),
        widget("beta", "widgets_beta", 4202),
    ];
    assert.deepEqual(
        validateManifestCoverage(widgets, {
            widgets_alpha: "http://localhost:4201/remoteEntry.js",
        }),
        [
            'Widget "beta" (widgets_beta) is missing from apps/showcase/public/module-federation.manifest.json.',
        ],
    );
});

test("reports manifest sync drift", () => {
    const expectedManifest = {
        widgets_alpha: "http://localhost:4201/remoteEntry.js",
    };
    assert.deepEqual(
        validateManifestSync(
            { widgets_alpha: "http://localhost:4201/remoteEntry.js" },
            expectedManifest,
        ),
        [],
    );
    const syncMessage =
        'apps/showcase/public/module-federation.manifest.json is out of sync with the widget inventory. Run "npx nx run local-widget-host:sync-manifest".';
    assert.deepEqual(
        validateManifestSync(
            {
                widgets_alpha: "http://localhost:4201/remoteEntry.js",
                widgets_beta: "http://localhost:4202/remoteEntry.js",
            },
            expectedManifest,
        ),
        [syncMessage],
    );
    assert.deepEqual(
        validateManifestSync(
            { widgets_alpha: "http://localhost:4202/remoteEntry.js" },
            expectedManifest,
        ),
        [syncMessage],
    );
});
