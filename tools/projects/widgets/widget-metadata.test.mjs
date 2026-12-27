import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { readMetadataFromConstants } from "./widget-metadata.mjs";

function withConstants(files, callback) {
    const root = mkdtempSync(path.join(os.tmpdir(), "widget-metadata-"));
    const directory = path.join(root, "src", "app", "constants");
    try {
        if (files !== undefined) {
            mkdirSync(directory, { recursive: true });
            for (const [name, content] of Object.entries(files)) {
                writeFileSync(path.join(directory, name), content);
            }
        }
        callback(directory);
    } finally {
        rmSync(root, { recursive: true, force: true });
    }
}

const fullMetadataSource = `export const DEMO_WIDGET_METADATA = {
    type: "demo",
    name: "Demo",
    description: "Demo widget.",
    category: "Core",
    tags: ["demo", "core"],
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
};
export default DEMO_WIDGET_METADATA;
`;

const minimalMetadataSource = `export const DEMO_WIDGET_METADATA = {
    type: "demo",
    name: "Demo",
    description: "Demo widget.",
    category: "Core",
    icon: "grid",
    iconTone: "primary",
    defaultCols: 2,
    defaultRows: 2,
};
`;

test("reports a missing constants directory", () => {
    withConstants(undefined, (directory) => {
        assert.deepEqual(readMetadataFromConstants(directory), {
            metadata: undefined,
            metadataFile: undefined,
            error: "src/app/constants does not exist.",
        });
    });
});

test("requires exactly one metadata file", () => {
    withConstants({ "demo.constants.ts": "" }, (directory) => {
        assert.deepEqual(readMetadataFromConstants(directory), {
            metadata: undefined,
            metadataFile: undefined,
            error: "expected exactly one *.metadata.ts file in src/app/constants, found 0.",
        });
    });
    withConstants(
        {
            "first.metadata.ts": minimalMetadataSource,
            "second.metadata.ts": minimalMetadataSource,
        },
        (directory) => {
            assert.deepEqual(readMetadataFromConstants(directory), {
                metadata: undefined,
                metadataFile: undefined,
                error: "expected exactly one *.metadata.ts file in src/app/constants, found 2.",
            });
        },
    );
});

test("reads full metadata and normalizes its path", () => {
    withConstants({ "demo.metadata.ts": fullMetadataSource }, (directory) => {
        const result = readMetadataFromConstants(directory);
        assert.equal(result.error, undefined);
        assert.match(
            result.metadataFile,
            /src\/app\/constants\/demo\.metadata\.ts$/,
        );
        assert.deepEqual(result.metadata, {
            type: "demo",
            name: "Demo",
            description: "Demo widget.",
            category: "Core",
            tags: ["demo", "core"],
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
});

test("applies defaults for omitted optional metadata fields", () => {
    withConstants(
        { "demo.metadata.ts": minimalMetadataSource },
        (directory) => {
            const result = readMetadataFromConstants(directory);
            assert.equal(result.error, undefined);
            assert.deepEqual(result.metadata, {
                type: "demo",
                name: "Demo",
                description: "Demo widget.",
                category: "Core",
                tags: [],
                icon: "grid",
                iconTone: "primary",
                defaultCols: 2,
                defaultRows: 2,
                publishes: [],
                subscribes: [],
                hostContractRange: "^1.0.0",
                requiredSingletons: {},
                stateSchemaVersion: 1,
                frame: { hideHeader: false, transparentBackground: false },
            });
        },
    );
});

test("accepts template literals and identifier record keys", () => {
    const source = `export const DEMO_WIDGET_METADATA = {
    type: \`demo\`,
    name: \`Demo\`,
    description: "Demo widget.",
    category: "Core",
    tags: [\`demo\`],
    icon: "grid",
    iconTone: "primary",
    defaultCols: 2,
    defaultRows: 2,
    requiredSingletons: { shared: \`^1.0.0\` },
};`;
    withConstants({ "demo.metadata.ts": source }, (directory) => {
        const result = readMetadataFromConstants(directory);
        assert.equal(result.error, undefined);
        assert.deepEqual(result.metadata.tags, ["demo"]);
        assert.deepEqual(result.metadata.requiredSingletons, {
            shared: "^1.0.0",
        });
    });
});

test("reports files without a typed metadata object", () => {
    withConstants(
        { "demo.metadata.ts": "export const VALUE = {};" },
        (directory) => {
            assert.deepEqual(readMetadataFromConstants(directory), {
                metadata: undefined,
                metadataFile: path
                    .join(directory, "demo.metadata.ts")
                    .replaceAll(path.sep, "/"),
                error: "no widget metadata object with a string type was found.",
            });
        },
    );
});

test("reports non-literal required string fields", () => {
    const source = `export const DEMO_WIDGET_METADATA = {
    type: "demo",
    name: NAME,
    description: "Demo widget.",
    category: "Core",
    icon: "grid",
    iconTone: "primary",
    defaultCols: 2,
    defaultRows: 2,
};`;
    withConstants({ "demo.metadata.ts": source }, (directory) => {
        const result = readMetadataFromConstants(directory);
        assert.equal(result.metadata, undefined);
        assert.equal(
            result.error,
            "name, description, category, icon, and iconTone must be string literals.",
        );
    });
});

test("reports non-literal numeric fields", () => {
    const source = `export const DEMO_WIDGET_METADATA = {
    type: "demo",
    name: "Demo",
    description: "Demo widget.",
    category: "Core",
    icon: "grid",
    iconTone: "primary",
    defaultCols: "2",
    defaultRows: 2,
};`;
    withConstants({ "demo.metadata.ts": source }, (directory) => {
        const result = readMetadataFromConstants(directory);
        assert.equal(result.metadata, undefined);
        assert.equal(
            result.error,
            "defaultCols and defaultRows must be numeric literals.",
        );
    });
});

test("reports non-literal optional fields and collection entries", () => {
    const expected =
        "tags, publishes, subscribes, hostContractRange, requiredSingletons, and stateSchemaVersion must use literal values when present.";
    const cases = [
        `tags: TAGS,`,
        `tags: ["demo", 1],`,
        `publishes: ["demo.selected.v1"], subscribes: SUBSCRIBES,`,
        `hostContractRange: HOST_RANGE,`,
        `requiredSingletons: { shared: DEFAULT_RANGE },`,
        `stateSchemaVersion: SCHEMA_VERSION,`,
    ];
    for (const extraField of cases) {
        const source = `export const DEMO_WIDGET_METADATA = {
    type: "demo",
    name: "Demo",
    description: "Demo widget.",
    category: "Core",
    icon: "grid",
    iconTone: "primary",
    defaultCols: 2,
    defaultRows: 2,
    ${extraField}
};`;
        withConstants({ "demo.metadata.ts": source }, (directory) => {
            const result = readMetadataFromConstants(directory);
            assert.equal(result.metadata, undefined, extraField);
            assert.equal(result.error, expected, extraField);
        });
    }
    const source = `export const DEMO_WIDGET_METADATA = {
    type: "demo",
    name: "Demo",
    description: "Demo widget.",
    category: "Core",
    icon: "grid",
    iconTone: "primary",
    defaultCols: 2,
    defaultRows: 2,
    frame: { hideHeader: "yes" },
};`;
    withConstants({ "demo.metadata.ts": source }, (directory) => {
        const result = readMetadataFromConstants(directory);
        assert.equal(result.metadata, undefined);
        assert.equal(
            result.error,
            "frame must be an object of boolean hideHeader and transparentBackground literals when present.",
        );
    });
});

test("reports metadata file read errors with the resolved metadata path", () => {
    withConstants({}, (directory) => {
        mkdirSync(path.join(directory, "broken.metadata.ts"));
        const result = readMetadataFromConstants(directory);
        assert.equal(result.metadata, undefined);
        assert.match(
            result.metadataFile,
            /src\/app\/constants\/broken\.metadata\.ts$/,
        );
        assert.equal(typeof result.error, "string");
        assert.ok(result.error.length > 0);
    });
});
