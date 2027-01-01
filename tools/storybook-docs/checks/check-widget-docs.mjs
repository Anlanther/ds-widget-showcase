import fs from "node:fs";
import path from "node:path";
import { missingWidgetDocHeadings } from "../rules/storybook-conventions.mjs";
import { discoverWidgets, toPosixPath } from "../support/workspace-files.mjs";
import {
    checkWidgetDocsInventories,
    collectDesignSystemTypeNames,
} from "./widget-docs-inventory.mjs";

function checkWidgetMarkdown(widget, workspaceRoot, errors) {
    const docsFile = path.join(widget.root, "docs", `${widget.name}.md`);
    const relativeDocsFile = toPosixPath(
        path.relative(workspaceRoot, docsFile),
    );
    if (!fs.existsSync(docsFile)) {
        errors.push({
            file: relativeDocsFile,
            line: 1,
            message: "Widget docs file is missing.",
        });
        return;
    }
    const source = fs.readFileSync(docsFile, "utf8");
    const missing = missingWidgetDocHeadings(source);
    if (missing.length > 0) {
        errors.push({
            file: relativeDocsFile,
            line: 1,
            message: `Widget docs is missing required heading(s): ${missing.join(", ")}.`,
        });
    }
}

export function checkWidgetDocs(workspaceRoot, errors) {
    const typeNames = collectDesignSystemTypeNames(workspaceRoot);
    for (const widget of discoverWidgets(workspaceRoot)) {
        checkWidgetMarkdown(widget, workspaceRoot, errors);
        checkWidgetDocsInventories(widget, workspaceRoot, typeNames, errors);
    }
}
