import fs from "node:fs";
import path from "node:path";
import { toPosixPath } from "../../shared/text/text.mjs";

const IGNORED_DIRECTORIES = new Set([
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

export function walkFiles(directory, predicate, results = []) {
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
        if (entry.name.startsWith(".") || IGNORED_DIRECTORIES.has(entry.name)) {
            continue;
        }
        const entryPath = path.join(directory, entry.name);
        if (entry.isDirectory()) {
            walkFiles(entryPath, predicate, results);
        } else if (entry.isFile() && predicate(entryPath, entry.name)) {
            results.push(entryPath);
        }
    }
    return results;
}

export function discoverWidgetKitPackages(workspaceRoot) {
    const packagesRoot = path.join(workspaceRoot, "libs", "widget-kit");
    if (!fs.existsSync(packagesRoot)) {
        return [];
    }
    const packages = [];
    for (const entry of fs
        .readdirSync(packagesRoot, { withFileTypes: true })
        .sort((first, second) => first.name.localeCompare(second.name))) {
        if (!entry.isDirectory() || entry.name.startsWith(".")) {
            continue;
        }
        const root = path.join(packagesRoot, entry.name);
        if (!fs.existsSync(path.join(root, "project.json"))) {
            continue;
        }
        packages.push({
            name: entry.name,
            root,
            relativeRoot: toPosixPath(path.relative(workspaceRoot, root)),
        });
    }
    return packages;
}

export function discoverWidgets(workspaceRoot) {
    const widgets = [];
    const visit = (directory) => {
        if (!fs.existsSync(directory)) {
            return;
        }
        if (fs.existsSync(path.join(directory, "project.json"))) {
            widgets.push({
                name: path.basename(directory),
                root: directory,
                relativeRoot: toPosixPath(
                    path.relative(workspaceRoot, directory),
                ),
            });
            return;
        }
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
                !entry.isDirectory() ||
                entry.name.startsWith(".") ||
                IGNORED_DIRECTORIES.has(entry.name)
            ) {
                continue;
            }
            visit(path.join(directory, entry.name));
        }
    };
    visit(path.join(workspaceRoot, "apps", "widgets"));
    return widgets;
}

export { toPosixPath };
