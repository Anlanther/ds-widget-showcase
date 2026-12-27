import fs from "node:fs";
import path from "node:path";
import { toPosixPath } from "../../shared/text/text.mjs";
import { checkRootAdrIndex } from "./adr-index-check.mjs";
import { checkPackageReadme, checkProjectDocsCoverage } from "./coverage-checks.mjs";
import { checkDocsHierarchy } from "./docs-hierarchy-check.mjs";
import { checkDocumentationIndex } from "./index-check.mjs";
import {
    collectLineLinks,
    getVisibleMarkdownLines,
    isLocalLinkTarget,
    resolveLocalLink,
} from "../support/markdown.mjs";
import { checkDashCharacters } from "./text-checks.mjs";
import { findDocsIndexes, walkMarkdownFiles } from "../support/workspace-files.mjs";

function checkMarkdownLinks(filePath, lines, errors) {
    const relativeFile = toPosixPath(filePath);
    for (const { target, line } of collectLineLinks(lines)) {
        if (!isLocalLinkTarget(target)) {
            continue;
        }
        const resolved = resolveLocalLink(filePath, target);
        if (resolved && !fs.existsSync(resolved)) {
            errors.push({
                file: relativeFile,
                line,
                message: `Markdown link target "${target}" does not exist.`,
            });
        }
    }
}

export function checkRepository(workspaceRoot) {
    const errors = [];
    const indexFiles = findDocsIndexes(workspaceRoot);
    const indexFileSet = new Set(
        indexFiles.map((filePath) => path.resolve(filePath)),
    );
    const markdownFiles = walkMarkdownFiles(workspaceRoot);
    for (const filePath of markdownFiles) {
        const source = fs.readFileSync(filePath, "utf8");
        const visibleLines = getVisibleMarkdownLines(source);
        if (!indexFileSet.has(path.resolve(filePath))) {
            checkMarkdownLinks(filePath, visibleLines, errors);
        }
        checkDashCharacters(filePath, visibleLines, errors);
    }
    for (const indexPath of indexFiles) {
        checkDocumentationIndex(workspaceRoot, indexPath, errors);
        checkPackageReadme(workspaceRoot, indexPath, errors);
    }
    checkRootAdrIndex(workspaceRoot, errors);
    checkDocsHierarchy(workspaceRoot, indexFiles, errors);
    checkProjectDocsCoverage(workspaceRoot, errors);
    return errors.map((error) => ({
        ...error,
        file: toPosixPath(error.file),
    }));
}
