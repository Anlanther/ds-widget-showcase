import assert from "node:assert/strict";
import test from "node:test";
import { checkRepository } from "./check-repository.mjs";
import { withFixture, writeFixture } from "../support/docs-check-test-helpers.mjs";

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
