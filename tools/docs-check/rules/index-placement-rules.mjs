import path from "node:path";
import { toPosixPath } from "../../shared/text/text.mjs";
import { isDocsIndexPath, isInside } from "../support/markdown.mjs";

export function classifyDocsIndex(workspaceRoot, indexPath, { hasManifest }) {
    const rootIndex = path.resolve(workspaceRoot, "docs", "index.md");
    if (path.resolve(indexPath) === rootIndex) {
        return "root";
    }
    const packageRoot = path.dirname(path.dirname(indexPath));
    return hasManifest(packageRoot) ? "package" : "group";
}

export function validateIndexPlacement({
    workspaceRoot,
    docsDirectory,
    kind,
    relativeIndex,
    table,
    row,
    link,
    normalizedTarget,
    classifyIndex,
    errors,
}) {
    const targetKind = isDocsIndexPath(normalizedTarget)
        ? classifyIndex(normalizedTarget)
        : null;
    if (targetKind) {
        if (kind === "root" || kind === "group") {
            const expectedLabel = toPosixPath(
                path.relative(workspaceRoot, normalizedTarget),
            );
            if (link.label !== expectedLabel) {
                errors.push({
                    file: relativeIndex,
                    line: row.line,
                    message: `Child index link text must be the workspace-relative path "${expectedLabel}".`,
                });
            }
            const expectedSection =
                targetKind === "group" ? "Groups" : "Packages";
            if (table.section !== expectedSection) {
                errors.push({
                    file: relativeIndex,
                    line: row.line,
                    message: `Child ${targetKind} index rows must be under the "## ${expectedSection}" section.`,
                });
            }
        } else if (
            kind === "package" &&
            !isInside(docsDirectory, normalizedTarget)
        ) {
            errors.push({
                file: relativeIndex,
                line: row.line,
                message: `Package documentation index links to another docs index outside its docs folder: "${link.target}".`,
            });
        }
    } else if (kind === "root" || kind === "group") {
        if (!isInside(docsDirectory, normalizedTarget)) {
            errors.push({
                file: relativeIndex,
                line: row.line,
                message: `Documentation index row links outside its docs folder to a non-index document: "${link.target}".`,
            });
        }
    } else if (
        kind === "package" &&
        !isInside(docsDirectory, normalizedTarget)
    ) {
        errors.push({
            file: relativeIndex,
            line: row.line,
            message: `Package documentation index lists a document outside its docs folder: "${toPosixPath(path.relative(docsDirectory, normalizedTarget))}".`,
        });
    }
}

export function recordIndexTarget({
    docsDirectory,
    relativeIndex,
    row,
    link,
    normalizedTarget,
    allLinkTargets,
    listedInsideDocs,
    errors,
}) {
    if (allLinkTargets.has(normalizedTarget)) {
        errors.push({
            file: relativeIndex,
            line: row.line,
            message: `Documentation index lists "${link.target}" more than once.`,
        });
    } else {
        allLinkTargets.set(normalizedTarget, row.line);
    }
    if (isInside(docsDirectory, normalizedTarget)) {
        if (listedInsideDocs.has(normalizedTarget)) {
            errors.push({
                file: relativeIndex,
                line: row.line,
                message: `Documentation index lists "${link.target}" more than once.`,
            });
        } else {
            listedInsideDocs.set(normalizedTarget, row.line);
        }
    }
}

export function validateIndexCompleteness({
    workspaceRoot,
    docsDirectory,
    relativeIndex,
    listedInsideDocs,
    expectedFiles,
    errors,
}) {
    for (const expected of expectedFiles) {
        if (!listedInsideDocs.has(expected)) {
            errors.push({
                file: relativeIndex,
                line: 1,
                message: `Documentation index is missing "${toPosixPath(path.relative(docsDirectory, expected))}".`,
            });
        }
    }
    for (const listed of listedInsideDocs.keys()) {
        if (!expectedFiles.includes(listed)) {
            // Links outside the docs folder in the root Packages group are allowed.
            if (docsDirectory !== path.join(workspaceRoot, "docs")) {
                errors.push({
                    file: relativeIndex,
                    line: listedInsideDocs.get(listed),
                    message: `Package documentation index lists a document outside its docs folder: "${toPosixPath(path.relative(docsDirectory, listed))}".`,
                });
            }
        }
    }
}
