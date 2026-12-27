import fs from "node:fs";
import path from "node:path";

export const IGNORED_DIRECTORIES = new Set([
    "node_modules",
    "dist",
    "tmp",
    ".nx",
    ".git",
    ".angular",
    "out-tsc",
    "playwright-report",
    "test-results",
    ".verdaccio",
]);

export function hasProjectManifest(directory) {
    return (
        fs.existsSync(path.join(directory, "project.json")) ||
        fs.existsSync(path.join(directory, "package.json"))
    );
}

export function walkMarkdownFiles(directory, results = []) {
    if (!fs.existsSync(directory)) {
        return results;
    }
    let entries;
    try {
        entries = fs.readdirSync(directory, { withFileTypes: true });
    } catch {
        return results;
    }
    for (const entry of entries.sort((first, second) =>
        first.name.localeCompare(second.name),
    )) {
        if (
            entry.name.startsWith(".") ||
            IGNORED_DIRECTORIES.has(entry.name)
        ) {
            continue;
        }
        const entryPath = path.join(directory, entry.name);
        if (entry.isDirectory()) {
            walkMarkdownFiles(entryPath, results);
        } else if (entry.isFile() && entry.name.endsWith(".md")) {
            results.push(entryPath);
        }
    }
    return results;
}

export function findDocsIndexes(workspaceRoot) {
    return walkMarkdownFiles(workspaceRoot).filter(
        (filePath) =>
            path.basename(filePath) === "index.md" &&
            path.basename(path.dirname(filePath)) === "docs",
    );
}

export function listDocsSiblingFiles(docsDirectory) {
    const results = [];
    const walk = (directory) => {
        let entries;
        try {
            entries = fs.readdirSync(directory, { withFileTypes: true });
        } catch {
            return;
        }
        for (const entry of entries.sort((first, second) =>
            first.name.localeCompare(second.name),
        )) {
            if (
                entry.name.startsWith(".") ||
                IGNORED_DIRECTORIES.has(entry.name)
            ) {
                continue;
            }
            const entryPath = path.join(directory, entry.name);
            if (entry.isDirectory()) {
                walk(entryPath);
            } else if (entry.isFile() && entry.name.endsWith(".md")) {
                if (
                    !(
                        path.dirname(entryPath) === docsDirectory &&
                        entry.name === "index.md"
                    )
                ) {
                    results.push(entryPath);
                }
            }
        }
    };
    walk(docsDirectory);
    return results;
}
