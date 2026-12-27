import assert from "node:assert/strict";
import test from "node:test";
import { checkRepository } from "./check-repository.mjs";
import {
    addGroupedPackageFixture,
    withFixture,
    writeFixture,
} from "../support/docs-check-test-helpers.mjs";

test("reports index links that do not resolve", () => {
    withFixture((root) => {
        writeFixture(
            root,
            "docs/index.md",
            [
                "# Documentation Index",
                "",
                "| Document | Summary | Read when |",
                "| -------- | ------- | --------- |",
                "| [missing.md](./missing.md) | Missing. | Checking missing docs. |",
                "",
            ].join("\n"),
        );
        const errors = checkRepository(root);
        assert.ok(
            errors.some((error) =>
                error.message.includes('link "./missing.md" does not exist'),
            ),
        );
    });
});

test("reports duplicate index rows and unindexed docs", () => {
    withFixture((root) => {
        writeFixture(root, "docs/extra.md", "# Extra\n");
        writeFixture(
            root,
            "docs/index.md",
            [
                "# Documentation Index",
                "",
                "| Document | Summary | Read when |",
                "| -------- | ------- | --------- |",
                "| [guide.md](./guide.md) | Guide. | Reading guide. |",
                "| [guide.md](./guide.md) | Guide again. | Reading guide. |",
                "",
            ].join("\n"),
        );
        const errors = checkRepository(root);
        assert.ok(
            errors.some((error) =>
                error.message.includes('lists "./guide.md" more than once'),
            ),
        );
        assert.ok(
            errors.some((error) =>
                error.message.includes('missing "extra.md"'),
            ),
        );
    });
});

test("requires group indexes to use the matching section for child indexes", () => {
    withFixture((root) => {
        addGroupedPackageFixture(root);
        writeFixture(
            root,
            "apps/docs/index.md",
            [
                "# Documentation Index",
                "",
                "## Groups",
                "",
                "| Document | Summary | Read when |",
                "| -------- | ------- | --------- |",
                "| [apps/demo/docs/index.md](../demo/docs/index.md) | Demo package. | Working in demo. |",
                "",
            ].join("\n"),
        );
        const errors = checkRepository(root);
        assert.ok(
            errors.some((error) =>
                error.message.includes(
                    'Child package index rows must be under the "## Packages" section',
                ),
            ),
        );
    });
});

test("reports index table schema and missing-table errors in stable order", () => {
    withFixture((root) => {
        writeFixture(
            root,
            "docs/index.md",
            [
                "| Document | Summary | When |",
                "| -------- | ------- | ---- |",
                "| [guide.md](./guide.md) | Guide. | Reading guide. |",
                "",
            ].join("\n"),
        );
        assert.deepEqual(checkRepository(root), [
            {
                file: "docs/index.md",
                line: 1,
                message:
                    "Documentation index tables must use Document, Summary and Read when columns.",
            },
            {
                file: "docs/index.md",
                line: 1,
                message:
                    "Documentation index has no Document, Summary and Read when table.",
            },
        ]);
    });
});

test("reports index rows with missing cells, links, summaries and read triggers", () => {
    withFixture((root) => {
        writeFixture(
            root,
            "docs/index.md",
            [
                "| Document | Summary | Read when |",
                "| -------- | ------- | --------- |",
                "| [guide.md](./guide.md) | Guide. |",
                "",
            ].join("\n"),
        );
        assert.ok(
            checkRepository(root).some(
                (error) =>
                    error.message ===
                    "Documentation index row must have Document, Summary and Read when cells.",
            ),
        );

        writeFixture(
            root,
            "docs/index.md",
            [
                "| Document | Summary | Read when |",
                "| -------- | ------- | --------- |",
                "| guide.md | Guide. | Reading guide. |",
                "",
            ].join("\n"),
        );
        assert.ok(
            checkRepository(root).some(
                (error) =>
                    error.message ===
                    "Documentation index row must link to a document in the Document cell.",
            ),
        );

        writeFixture(
            root,
            "docs/index.md",
            [
                "| Document | Summary | Read when |",
                "| -------- | ------- | --------- |",
                "| [guide.md](./guide.md) |  | Reading guide. |",
                "",
            ].join("\n"),
        );
        assert.ok(
            checkRepository(root).some(
                (error) =>
                    error.message ===
                    "Documentation index summary must not be empty.",
            ),
        );

        writeFixture(
            root,
            "docs/index.md",
            [
                "| Document | Summary | Read when |",
                "| -------- | ------- | --------- |",
                "| [guide.md](./guide.md) | Guide. | Reading guide |",
                "",
            ].join("\n"),
        );
        assert.ok(
            checkRepository(root).some(
                (error) =>
                    error.message ===
                    "Read when must be a short trigger ending with a period.",
            ),
        );
    });
});

test("reports child index labels, out-of-folder links and invalid package links", () => {
    withFixture((root) => {
        addGroupedPackageFixture(root);
        writeFixture(
            root,
            "apps/docs/index.md",
            [
                "# Documentation Index",
                "",
                "## Packages",
                "",
                "| Document | Summary | Read when |",
                "| -------- | ------- | --------- |",
                "| [demo](../demo/docs/index.md) | Demo package. | Working in demo. |",
                "",
            ].join("\n"),
        );
        assert.ok(
            checkRepository(root).some(
                (error) =>
                    error.message ===
                    'Child index link text must be the workspace-relative path "apps/demo/docs/index.md".',
            ),
        );
    });

    withFixture((root) => {
        writeFixture(root, "outside.md", "# Outside\n");
        writeFixture(
            root,
            "docs/index.md",
            [
                "# Documentation Index",
                "",
                "## Root",
                "",
                "| Document | Summary | Read when |",
                "| -------- | ------- | --------- |",
                "| [guide.md](./guide.md) | Guide summary. | Reading the guide. |",
                "| [outside.md](../outside.md) | Outside summary. | Reading outside. |",
                "",
            ].join("\n"),
        );
        assert.ok(
            checkRepository(root).some(
                (error) =>
                    error.message ===
                    'Documentation index row links outside its docs folder to a non-index document: "../outside.md".',
            ),
        );
    });

    withFixture((root) => {
        addGroupedPackageFixture(root);
        writeFixture(
            root,
            "apps/demo/docs/index.md",
            [
                "# Demo",
                "",
                "| Document | Summary | Read when |",
                "| -------- | ------- | --------- |",
                "| [root](../../../docs/index.md) | Root index. | Reading root. |",
                "",
            ].join("\n"),
        );
        assert.ok(
            checkRepository(root).some(
                (error) =>
                    error.message ===
                    'Package documentation index links to another docs index outside its docs folder: "../../../docs/index.md".',
            ),
        );
    });

    withFixture((root) => {
        addGroupedPackageFixture(root);
        writeFixture(
            root,
            "apps/demo/docs/index.md",
            [
                "# Demo",
                "",
                "| Document | Summary | Read when |",
                "| -------- | ------- | --------- |",
                "| [readme](../../../README.md) | Root readme. | Reading readme. |",
                "",
            ].join("\n"),
        );
        assert.ok(
            checkRepository(root).some(
                (error) =>
                    error.message ===
                    'Package documentation index lists a document outside its docs folder: "../../../README.md".',
            ),
        );
    });
});
