import path from "node:path";
import { extractMarkdownLink, resolveLocalLink } from "../support/markdown.mjs";

export const REQUIRED_COLUMNS = ["Document", "Summary", "Read when"];

export function selectDocumentTables(tables, errors, relativeIndex) {
    const documentTables = [];
    for (const table of tables) {
        const header = table.rows[0]?.cells ?? [];
        const normalized = header.map((cell) => cell.trim());
        if (normalized[0] === "Document") {
            if (
                normalized.length < REQUIRED_COLUMNS.length ||
                REQUIRED_COLUMNS.some(
                    (column, columnIndex) => normalized[columnIndex] !== column,
                )
            ) {
                errors.push({
                    file: relativeIndex,
                    line: table.startLine,
                    message:
                        "Documentation index tables must use Document, Summary and Read when columns.",
                });
                continue;
            }
            documentTables.push(table);
        }
    }
    return documentTables;
}

export function validateIndexRow(
    row,
    { indexPath, relativeIndex, fileExists, errors },
) {
    if (row.cells.length < REQUIRED_COLUMNS.length) {
        errors.push({
            file: relativeIndex,
            line: row.line,
            message:
                "Documentation index row must have Document, Summary and Read when cells.",
        });
        return null;
    }
    const [documentCell, summaryCell, readWhenCell] = row.cells;
    const link = extractMarkdownLink(documentCell);
    if (!link) {
        errors.push({
            file: relativeIndex,
            line: row.line,
            message:
                "Documentation index row must link to a document in the Document cell.",
        });
        return null;
    }
    const resolved = resolveLocalLink(indexPath, link.target);
    if (!resolved || !fileExists(resolved)) {
        errors.push({
            file: relativeIndex,
            line: row.line,
            message: `Documentation index link "${link.target}" does not exist.`,
        });
        return null;
    }
    if (!summaryCell.trim()) {
        errors.push({
            file: relativeIndex,
            line: row.line,
            message: "Documentation index summary must not be empty.",
        });
    }
    if (!readWhenCell.trim() || !readWhenCell.trim().endsWith(".")) {
        errors.push({
            file: relativeIndex,
            line: row.line,
            message: "Read when must be a short trigger ending with a period.",
        });
    }
    return {
        link,
        normalizedTarget: path.resolve(resolved),
    };
}
