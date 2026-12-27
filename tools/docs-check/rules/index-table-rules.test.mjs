import assert from "node:assert/strict";
import path from "node:path";
import test from "node:test";
import { parseTables } from "../support/markdown.mjs";
import {
    REQUIRED_COLUMNS,
    selectDocumentTables,
    validateIndexRow,
} from "./index-table-rules.mjs";

test("selects document tables and reports invalid schemas", () => {
    const errors = [];
    const tables = parseTables([
        "| Document | Summary | When |",
        "| --- | --- | --- |",
        "| [a.md](./a.md) | A. | Reading A. |",
        "",
        "| Document | Summary | Read when |",
        "| --- | --- | --- |",
        "| [b.md](./b.md) | B. | Reading B. |",
    ]);
    const selected = selectDocumentTables(tables, errors, "docs/index.md");
    assert.equal(selected.length, 1);
    assert.deepEqual(errors, [
        {
            file: "docs/index.md",
            line: 1,
            message:
                "Documentation index tables must use Document, Summary and Read when columns.",
        },
    ]);
    assert.deepEqual(REQUIRED_COLUMNS, ["Document", "Summary", "Read when"]);
});

test("validates index rows and returns normalized targets", () => {
    const indexPath = path.resolve("/workspace/docs/index.md");
    const fileExists = (candidate) =>
        candidate === path.resolve("/workspace/docs/guide.md");
    const validate = (row) => {
        const errors = [];
        const entry = validateIndexRow(row, {
            indexPath,
            relativeIndex: "docs/index.md",
            fileExists,
            errors,
        });
        return { entry, errors };
    };

    assert.deepEqual(
        validate({
            cells: ["[guide.md](./guide.md)", "Guide."],
            line: 3,
        }),
        {
            entry: null,
            errors: [
                {
                    file: "docs/index.md",
                    line: 3,
                    message:
                        "Documentation index row must have Document, Summary and Read when cells.",
                },
            ],
        },
    );
    assert.deepEqual(
        validate({
            cells: ["guide.md", "Guide.", "Reading guide."],
            line: 4,
        }),
        {
            entry: null,
            errors: [
                {
                    file: "docs/index.md",
                    line: 4,
                    message:
                        "Documentation index row must link to a document in the Document cell.",
                },
            ],
        },
    );
    assert.deepEqual(
        validate({
            cells: ["[missing.md](./missing.md)", "Missing.", "Reading."],
            line: 5,
        }),
        {
            entry: null,
            errors: [
                {
                    file: "docs/index.md",
                    line: 5,
                    message:
                        'Documentation index link "./missing.md" does not exist.',
                },
            ],
        },
    );

    const { entry, errors } = validate({
        cells: ["[guide.md](./guide.md)", "", "Reading guide"],
        line: 6,
    });
    assert.equal(
        entry.normalizedTarget,
        path.resolve("/workspace/docs/guide.md"),
    );
    assert.deepEqual(errors, [
        {
            file: "docs/index.md",
            line: 6,
            message: "Documentation index summary must not be empty.",
        },
        {
            file: "docs/index.md",
            line: 6,
            message: "Read when must be a short trigger ending with a period.",
        },
    ]);
});
