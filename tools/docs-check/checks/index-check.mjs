import fs from "node:fs";
import path from "node:path";
import { toPosixPath } from "../../shared/text/text.mjs";
import {
    classifyDocsIndex,
    recordIndexTarget,
    validateIndexCompleteness,
    validateIndexPlacement,
} from "../rules/index-placement-rules.mjs";
import {
    selectDocumentTables,
    validateIndexRow,
} from "../rules/index-table-rules.mjs";
import {
    getVisibleMarkdownLines,
    isSeparatorRow,
    parseTables,
} from "../support/markdown.mjs";
import { hasProjectManifest, listDocsSiblingFiles } from "../support/workspace-files.mjs";

export function checkDocumentationIndex(workspaceRoot, indexPath, errors) {
    const docsDirectory = path.dirname(indexPath);
    const relativeIndex = toPosixPath(path.relative(workspaceRoot, indexPath));
    const classifyIndex = (candidate) =>
        classifyDocsIndex(workspaceRoot, candidate, {
            hasManifest: hasProjectManifest,
        });
    const kind = classifyIndex(indexPath);
    const source = fs.readFileSync(indexPath, "utf8");
    const visibleLines = getVisibleMarkdownLines(source);
    const tables = parseTables(visibleLines);
    const documentTables = selectDocumentTables(tables, errors, relativeIndex);
    if (documentTables.length === 0) {
        const docsFiles = listDocsSiblingFiles(docsDirectory);
        if (docsFiles.length > 0) {
            errors.push({
                file: relativeIndex,
                line: 1,
                message:
                    "Documentation index has no Document, Summary and Read when table.",
            });
        }
        return;
    }
    const listedInsideDocs = new Map();
    const allLinkTargets = new Map();
    for (const table of documentTables) {
        for (const row of table.rows.slice(1)) {
            if (isSeparatorRow(row.cells)) {
                continue;
            }
            const entry = validateIndexRow(row, {
                indexPath,
                relativeIndex,
                fileExists: fs.existsSync,
                errors,
            });
            if (!entry) {
                continue;
            }
            validateIndexPlacement({
                workspaceRoot,
                docsDirectory,
                kind,
                relativeIndex,
                table,
                row,
                link: entry.link,
                normalizedTarget: entry.normalizedTarget,
                classifyIndex,
                errors,
            });
            recordIndexTarget({
                docsDirectory,
                relativeIndex,
                row,
                link: entry.link,
                normalizedTarget: entry.normalizedTarget,
                allLinkTargets,
                listedInsideDocs,
                errors,
            });
        }
    }
    const expectedFiles = listDocsSiblingFiles(docsDirectory).map(
        (filePath) => path.resolve(filePath),
    );
    validateIndexCompleteness({
        workspaceRoot,
        docsDirectory,
        relativeIndex,
        listedInsideDocs,
        expectedFiles,
        errors,
    });
}
