import assert from "node:assert/strict";
import path from "node:path";
import test from "node:test";
import {
    ADR_LINK_PATTERN,
    collectLineLinks,
    extractMarkdownLink,
    getVisibleMarkdownLines,
    isInside,
    isLocalLinkTarget,
    parseTables,
    resolveLocalLink,
    splitTableRow,
} from "./markdown.mjs";

test("strips fenced code blocks and masks inline code", () => {
    const lines = getVisibleMarkdownLines(
        [
            "# Guide",
            "",
            "Inline `hidden` text.",
            "",
            "```md",
            "hidden fence",
            "```",
            "",
            "~~~",
            "hidden tilde fence",
            "~~~",
            "",
            "Visible again.",
        ].join("\n"),
    );
    assert.equal(lines[2], "Inline          text.");
    assert.equal(lines[5], "");
    assert.equal(lines[9], "");
    assert.equal(lines[12], "Visible again.");
});

test("parses tables with their section and start line", () => {
    const lines = [
        "## Root",
        "",
        "| Document | Summary |",
        "| --- | --- |",
        "| [a.md](./a.md) | A \\| B |",
        "",
    ];
    const tables = parseTables(lines);
    assert.equal(tables.length, 1);
    assert.equal(tables[0].section, "Root");
    assert.equal(tables[0].startLine, 3);
    assert.deepEqual(tables[0].rows[2].cells, ["[a.md](./a.md)", "A \\| B"]);
    assert.deepEqual(splitTableRow("plain text"), null);
});

test("extracts markdown links and resolves local targets", () => {
    assert.deepEqual(extractMarkdownLink("[guide](./guide.md)"), {
        label: "guide",
        target: "./guide.md",
    });
    assert.equal(extractMarkdownLink("guide.md"), null);
    assert.equal(
        resolveLocalLink("/workspace/docs/index.md", "./guide.md#top"),
        path.resolve("/workspace/docs/guide.md"),
    );
    assert.equal(
        resolveLocalLink("/workspace/docs/index.md", "./a%20b.md?x=1"),
        path.resolve("/workspace/docs/a b.md"),
    );
    assert.equal(resolveLocalLink("/workspace/docs/index.md", "#top"), null);
    assert.equal(isLocalLinkTarget("https://example.com/a.md"), false);
    assert.equal(isLocalLinkTarget("//example.com/a.md"), false);
    assert.equal(isLocalLinkTarget("./a.md"), true);
    assert.equal(isInside("/workspace/docs", "/workspace/docs/a.md"), true);
    assert.equal(isInside("/workspace/docs", "/workspace/other/a.md"), false);
});

test("collects standard and ADR links with configured patterns", () => {
    const lines = [
        '[guide](./guide.md "Title")',
        "![image](./image.png)",
        "[adr](./adr/0001.md)",
    ];
    assert.deepEqual(
        collectLineLinks(lines).map((link) => [link.target, link.line]),
        [
            ["./guide.md", 1],
            ["./image.png", 2],
            ["./adr/0001.md", 3],
        ],
    );
    assert.deepEqual(
        collectLineLinks(lines, ADR_LINK_PATTERN).map((link) => [
            link.target,
            link.line,
        ]),
        [
            ["./image.png", 2],
            ["./adr/0001.md", 3],
        ],
    );
});
