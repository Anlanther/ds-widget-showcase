import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { checkRepository } from "./check-docs.mjs";

function writeFixture(root, relativePath, content) {
    const filePath = path.join(root, relativePath);
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    fs.writeFileSync(filePath, content, "utf8");
}

function createFixture() {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), "docs-check-"));
    writeFixture(
        root,
        "README.md",
        "# Fixture\n\nSee [docs/index.md](./docs/index.md).\n",
    );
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
            "",
        ].join("\n"),
    );
    writeFixture(root, "docs/guide.md", "# Guide\n");
    return root;
}

function withFixture(callback) {
    const root = createFixture();
    try {
        callback(root);
    } finally {
        fs.rmSync(root, { recursive: true, force: true });
    }
}

test("accepts a valid docs index and README pointer", () => {
    withFixture((root) => {
        assert.deepEqual(checkRepository(root), []);
    });
});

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

test("reports missing ADR index rows", () => {
    withFixture((root) => {
        writeFixture(root, "docs/adr/0001-example.md", "# ADR 0001\n");
        const errors = checkRepository(root);
        assert.ok(
            errors.some((error) =>
                error.message.includes(
                    'ADR index is missing "0001-example.md"',
                ),
            ),
        );
    });
});

test("reports missing README docs pointers", () => {
    withFixture((root) => {
        writeFixture(root, "README.md", "# Fixture\n");
        const errors = checkRepository(root);
        assert.ok(
            errors.some((error) =>
                error.message.includes(
                    "README.md must link to its sibling docs/index.md",
                ),
            ),
        );
    });
});

function addGroupedPackageFixture(root) {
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
            "",
            "## Groups",
            "",
            "| Document | Summary | Read when |",
            "| -------- | ------- | --------- |",
            "| [apps/docs/index.md](../apps/docs/index.md) | Apps group. | Working in apps. |",
            "",
        ].join("\n"),
    );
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
            "| [apps/demo/docs/index.md](../demo/docs/index.md) | Demo package. | Working in demo. |",
            "",
        ].join("\n"),
    );
    writeFixture(root, "apps/demo/project.json", "{}\n");
    writeFixture(
        root,
        "apps/demo/README.md",
        "# Demo\n\nSee [docs/index.md](./docs/index.md).\n",
    );
    writeFixture(root, "apps/demo/docs/index.md", "_No documents yet._\n");
}

test("accepts a group docs index without a README", () => {
    withFixture((root) => {
        addGroupedPackageFixture(root);
        assert.deepEqual(checkRepository(root), []);
    });
});

test("requires package indexes to have README files but not group indexes", () => {
    withFixture((root) => {
        addGroupedPackageFixture(root);
        fs.rmSync(path.join(root, "apps/demo/README.md"));
        const errors = checkRepository(root);
        assert.ok(
            errors.some((error) =>
                error.message.includes(
                    "Package with a docs index is missing README.md",
                ),
            ),
        );
        assert.ok(
            !errors.some((error) => error.file.includes("apps/docs/README.md")),
        );
    });
});

test("reports missing child indexes and root group links", () => {
    withFixture((root) => {
        addGroupedPackageFixture(root);
        writeFixture(
            root,
            "apps/docs/index.md",
            "# Documentation Index\n\n_No documents yet._\n",
        );
        let errors = checkRepository(root);
        assert.ok(
            errors.some((error) =>
                error.message.includes(
                    'missing its child index "apps/demo/docs/index.md"',
                ),
            ),
        );
        addGroupedPackageFixture(root);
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
                "",
            ].join("\n"),
        );
        errors = checkRepository(root);
        assert.ok(
            errors.some((error) =>
                error.message.includes(
                    'missing its child index "apps/docs/index.md"',
                ),
            ),
        );
    });
});

test("rejects child indexes linked by a non-nearest parent", () => {
    withFixture((root) => {
        addGroupedPackageFixture(root);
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
                "",
                "## Groups",
                "",
                "| Document | Summary | Read when |",
                "| -------- | ------- | --------- |",
                "| [apps/docs/index.md](../apps/docs/index.md) | Apps group. | Working in apps. |",
                "",
                "## Packages",
                "",
                "| Document | Summary | Read when |",
                "| -------- | ------- | --------- |",
                "| [apps/demo/docs/index.md](../apps/demo/docs/index.md) | Demo package. | Working in demo. |",
                "",
            ].join("\n"),
        );
        const errors = checkRepository(root);
        assert.ok(
            errors.some((error) =>
                error.message.includes("listed by a non-nearest parent"),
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

test("reports Nx projects missing README or docs files", () => {
    withFixture((root) => {
        writeFixture(root, "apps/demo/project.json", "{}\n");
        const errors = checkRepository(root);
        assert.ok(
            errors.some((error) =>
                error.message.includes("Nx project is missing docs/index.md"),
            ),
        );
        assert.ok(
            errors.some((error) =>
                error.message.includes("Nx project is missing README.md"),
            ),
        );
    });
});

test("reports em dash characters in Markdown", () => {
    withFixture((root) => {
        writeFixture(root, "docs/guide.md", "# Guide\n\nBad \u2013 dash.\n");
        const errors = checkRepository(root);
        assert.ok(
            errors.some((error) =>
                error.message.includes("must not contain em or en dash"),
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

test("reports a docs index without a parent in the hierarchy", () => {
    withFixture((root) => {
        fs.rmSync(path.join(root, "docs/index.md"));
        writeFixture(root, "apps/demo/project.json", "{}\n");
        writeFixture(
            root,
            "apps/demo/README.md",
            "# Demo\n\nSee [docs/index.md](./docs/index.md).\n",
        );
        writeFixture(root, "apps/demo/docs/index.md", "_No documents yet._\n");
        assert.ok(
            checkRepository(root).some(
                (error) =>
                    error.message ===
                    "Documentation index has no parent index in the docs hierarchy.",
            ),
        );
    });
});

test("reports dangling ADR index rows", () => {
    withFixture((root) => {
        writeFixture(root, "docs/adr/0001-example.md", "# ADR 0001\n");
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
                "| [adr/0001-example.md](./adr/0001-example.md) | ADR. | Reading ADR. |",
                "| [adr/0002-missing.md](./adr/0002-missing.md) | Missing ADR. | Reading missing ADR. |",
                "",
            ].join("\n"),
        );
        assert.ok(
            checkRepository(root).some(
                (error) =>
                    error.message ===
                    'ADR index references missing "0002-missing.md".',
            ),
        );
    });
});

test("reports broken non-index Markdown links and ignores fenced or inline code", () => {
    withFixture((root) => {
        writeFixture(
            root,
            "docs/guide.md",
            "# Guide\n\nSee [missing](../missing.md).\n",
        );
        assert.ok(
            checkRepository(root).some(
                (error) =>
                    error.message ===
                    'Markdown link target "../missing.md" does not exist.',
            ),
        );

        writeFixture(
            root,
            "docs/guide.md",
            [
                "# Guide",
                "",
                "Inline `\u2014` and `[link](../missing.md)` are ignored.",
                "",
                "```md",
                "\u2013 dash and [broken](../missing.md)",
                "```",
                "",
                "~~~md",
                "\u2014 dash and [broken](../missing.md)",
                "~~~",
                "",
            ].join("\n"),
        );
        assert.deepEqual(checkRepository(root), []);
    });
});

test("accepts README docs links without a leading dot slash", () => {
    withFixture((root) => {
        writeFixture(
            root,
            "README.md",
            "# Fixture\n\nSee [docs/index.md](docs/index.md).\n",
        );
        assert.deepEqual(checkRepository(root), []);
    });
});
