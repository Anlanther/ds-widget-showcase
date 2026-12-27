import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { checkRepository } from "./check-repository.mjs";
import {
    addGroupedPackageFixture,
    withFixture,
    writeFixture,
} from "../support/docs-check-test-helpers.mjs";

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
