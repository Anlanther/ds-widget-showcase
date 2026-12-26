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
