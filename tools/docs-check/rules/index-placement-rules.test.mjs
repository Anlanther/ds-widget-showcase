import assert from "node:assert/strict";
import path from "node:path";
import test from "node:test";
import {
    classifyDocsIndex,
    recordIndexTarget,
    validateIndexCompleteness,
    validateIndexPlacement,
} from "./index-placement-rules.mjs";

test("classifies root, package and group docs indexes", () => {
    const workspaceRoot = path.resolve("/workspace");
    const hasManifest = (directory) => directory.endsWith("apps/demo");
    const classify = (indexPath) =>
        classifyDocsIndex(workspaceRoot, indexPath, { hasManifest });
    assert.equal(classify(path.join(workspaceRoot, "docs/index.md")), "root");
    assert.equal(
        classify(path.join(workspaceRoot, "apps/demo/docs/index.md")),
        "package",
    );
    assert.equal(
        classify(path.join(workspaceRoot, "apps/docs/index.md")),
        "group",
    );
});

test("validates child index placement and records duplicates", () => {
    const workspaceRoot = path.resolve("/workspace");
    const docsDirectory = path.join(workspaceRoot, "docs");
    const normalizedTarget = path.join(
        workspaceRoot,
        "apps/docs/index.md",
    );
    const errors = [];
    validateIndexPlacement({
        workspaceRoot,
        docsDirectory,
        kind: "root",
        relativeIndex: "docs/index.md",
        table: { section: "Groups" },
        row: { line: 5 },
        link: { label: "bad-label", target: "../apps/docs/index.md" },
        normalizedTarget,
        classifyIndex: () => "group",
        errors,
    });
    assert.deepEqual(errors, [
        {
            file: "docs/index.md",
            line: 5,
            message:
                'Child index link text must be the workspace-relative path "apps/docs/index.md".',
        },
    ]);

    const allLinkTargets = new Map();
    const listedInsideDocs = new Map();
    const duplicateErrors = [];
    const target = path.join(docsDirectory, "guide.md");
    const record = () =>
        recordIndexTarget({
            docsDirectory,
            relativeIndex: "docs/index.md",
            row: { line: 7 },
            link: { target: "./guide.md" },
            normalizedTarget: target,
            allLinkTargets,
            listedInsideDocs,
            errors: duplicateErrors,
        });
    record();
    record();
    assert.equal(duplicateErrors.length, 2);
    assert.equal(duplicateErrors[0].message, 'Documentation index lists "./guide.md" more than once.');
});

test("reports missing and out-of-folder index files", () => {
    const workspaceRoot = path.resolve("/workspace");
    const docsDirectory = path.join(workspaceRoot, "apps/demo/docs");
    const errors = [];
    validateIndexCompleteness({
        workspaceRoot,
        docsDirectory,
        relativeIndex: "apps/demo/docs/index.md",
        listedInsideDocs: new Map([
            [path.join(docsDirectory, "extra.md"), 4],
        ]),
        expectedFiles: [path.join(docsDirectory, "guide.md")],
        errors,
    });
    assert.deepEqual(errors, [
        {
            file: "apps/demo/docs/index.md",
            line: 1,
            message: 'Documentation index is missing "guide.md".',
        },
        {
            file: "apps/demo/docs/index.md",
            line: 4,
            message:
                'Package documentation index lists a document outside its docs folder: "extra.md".',
        },
    ]);
});
