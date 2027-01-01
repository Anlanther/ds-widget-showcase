import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const MODULE_PATH = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    "../../../libs/shared-state/src/lib/widget-metadata.ts",
);

async function loadContract() {
    const source = fs.readFileSync(MODULE_PATH, "utf8");
    const { outputText } = ts.transpileModule(source, {
        compilerOptions: {
            module: ts.ModuleKind.ESNext,
            target: ts.ScriptTarget.ES2020,
        },
    });
    return import(
        `data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`
    );
}

const baseMetadata = {
    type: "demo",
    name: "Demo",
    description: "Demo widget.",
    category: "Core",
    tags: ["demo"],
    icon: "grid",
    iconTone: "primary",
    defaultCols: 4,
    defaultRows: 4,
};

test("host contract version is 2.1.0", async () => {
    const contract = await loadContract();
    assert.equal(contract.WIDGET_HOST_CONTRACT_VERSION, "2.1.0");
    assert.deepEqual(contract.DEFAULT_WIDGET_FRAME_CONFIG, {
        hideHeader: false,
        transparentBackground: false,
    });
});

test("isWidgetMetadata accepts valid frame configs and omits frame", async () => {
    const { isWidgetMetadata } = await loadContract();
    assert.equal(isWidgetMetadata(baseMetadata), true);
    assert.equal(
        isWidgetMetadata({
            ...baseMetadata,
            frame: { hideHeader: true, transparentBackground: false },
        }),
        true,
    );
    assert.equal(
        isWidgetMetadata({
            ...baseMetadata,
            frame: {},
        }),
        true,
    );
});

test("isWidgetMetadata rejects invalid frame configs", async () => {
    const { isWidgetMetadata } = await loadContract();
    for (const frame of [
        null,
        "hideHeader",
        [],
        { hideHeader: "yes" },
        { transparentBackground: 1 },
        { hideHeader: true, unknown: false },
    ]) {
        assert.equal(
            isWidgetMetadata({ ...baseMetadata, frame }),
            false,
            JSON.stringify(frame),
        );
    }
});
