import assert from "node:assert/strict";
import test from "node:test";
import { checkRepository } from "./check-repository.mjs";
import { withFixture, writeFixture } from "../support/docs-check-test-helpers.mjs";

test("accepts a valid docs index and README pointer", () => {
    withFixture((root) => {
        assert.deepEqual(checkRepository(root), []);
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
