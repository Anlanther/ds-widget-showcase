import assert from "node:assert/strict";
import test from "node:test";
import { checkRepository } from "./check-repository.mjs";
import { withFixture, writeFixture } from "../support/docs-check-test-helpers.mjs";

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
