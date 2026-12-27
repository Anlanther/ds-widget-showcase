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
