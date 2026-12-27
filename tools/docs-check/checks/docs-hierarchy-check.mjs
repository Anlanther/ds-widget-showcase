import fs from "node:fs";
import path from "node:path";
import { toPosixPath } from "../../shared/text/text.mjs";
import {
    collectLineLinks,
    getVisibleMarkdownLines,
    isLocalLinkTarget,
    resolveLocalLink,
} from "../support/markdown.mjs";

function collectLocalLinks(filePath) {
    const source = fs.readFileSync(filePath, "utf8");
    const lines = getVisibleMarkdownLines(source);
    const links = [];
    for (const { target, line } of collectLineLinks(lines)) {
        if (!isLocalLinkTarget(target)) {
            continue;
        }
        const resolved = resolveLocalLink(filePath, target);
        if (resolved) {
            links.push({
                target,
                resolved: path.resolve(resolved),
                line,
            });
        }
    }
    return links;
}

function findNearestParentDocsIndex(workspaceRoot, indexPath, indexSet) {
    const docsDirectory = path.dirname(indexPath);
    const packageRoot = path.dirname(docsDirectory);
    let ancestor = path.dirname(packageRoot);
    const workspaceRootPath = path.resolve(workspaceRoot);
    while (true) {
        const candidate = path.resolve(ancestor, "docs", "index.md");
        if (indexSet.has(candidate)) {
            return candidate;
        }
        if (ancestor === workspaceRootPath) {
            return null;
        }
        const parent = path.dirname(ancestor);
        if (parent === ancestor) {
            return null;
        }
        ancestor = parent;
    }
}

export function checkDocsHierarchy(workspaceRoot, indexFiles, errors) {
    const rootIndex = path.resolve(workspaceRoot, "docs", "index.md");
    const indexSet = new Set(
        indexFiles.map((filePath) => path.resolve(filePath)),
    );
    const linkedByParent = new Map();
    for (const indexPath of indexFiles) {
        const normalizedIndex = path.resolve(indexPath);
        for (const link of collectLocalLinks(indexPath)) {
            if (
                !indexSet.has(link.resolved) ||
                link.resolved === normalizedIndex
            ) {
                continue;
            }
            const entries = linkedByParent.get(link.resolved) ?? [];
            entries.push({ parent: normalizedIndex, line: link.line });
            linkedByParent.set(link.resolved, entries);
        }
    }
    for (const indexPath of indexFiles) {
        const normalizedIndex = path.resolve(indexPath);
        if (normalizedIndex === rootIndex) {
            continue;
        }
        const relativeIndex = toPosixPath(
            path.relative(workspaceRoot, normalizedIndex),
        );
        const nearestParent = findNearestParentDocsIndex(
            workspaceRoot,
            normalizedIndex,
            indexSet,
        );
        const listedBy = linkedByParent.get(normalizedIndex) ?? [];
        if (!nearestParent) {
            errors.push({
                file: relativeIndex,
                line: 1,
                message:
                    "Documentation index has no parent index in the docs hierarchy.",
            });
            continue;
        }
        const relativeParent = toPosixPath(
            path.relative(workspaceRoot, nearestParent),
        );
        if (!listedBy.some((entry) => entry.parent === nearestParent)) {
            errors.push({
                file: relativeParent,
                line: 1,
                message: `Documentation index is missing its child index "${relativeIndex}".`,
            });
        }
        for (const entry of listedBy) {
            if (entry.parent === nearestParent) {
                continue;
            }
            errors.push({
                file: toPosixPath(path.relative(workspaceRoot, entry.parent)),
                line: entry.line,
                message: `Documentation index "${relativeIndex}" is listed by a non-nearest parent; move the row to "${relativeParent}".`,
            });
        }
    }
}
