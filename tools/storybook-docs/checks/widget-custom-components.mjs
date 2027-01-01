import fs from "node:fs";
import path from "node:path";
import { extractArrayObjects } from "../support/inventory-parsing.mjs";
import { toPosixPath } from "../support/workspace-files.mjs";

function collectInventory(sources, constName) {
    let found = false;
    const entries = [];
    for (const source of sources) {
        const parsed = extractArrayObjects(source.source, constName);
        if (parsed !== undefined) {
            found = true;
            entries.push(...parsed);
        }
    }
    return { found, entries };
}

function componentFolders(widget) {
    const base = path.join(widget.root, "src", "app", "components");
    if (!fs.existsSync(base)) {
        return [];
    }
    const folders = [];
    const visit = (directory) => {
        let entries;
        try {
            entries = fs.readdirSync(directory, { withFileTypes: true });
        } catch {
            return;
        }
        for (const entry of entries.sort((first, second) =>
            first.name.localeCompare(second.name),
        )) {
            if (!entry.isDirectory() || entry.name.startsWith(".")) {
                continue;
            }
            const fullPath = path.join(directory, entry.name);
            const hasTypeScript = fs
                .readdirSync(fullPath)
                .some((name) => name.endsWith(".ts"));
            if (hasTypeScript) {
                folders.push(toPosixPath(path.relative(widget.root, fullPath)));
            }
            visit(fullPath);
        }
    };
    visit(base);
    return folders.sort();
}

function includesPath(entryPath, expectedPath) {
    const normalized = String(entryPath ?? "").replace(/\\/g, "/");
    return (
        normalized === expectedPath ||
        normalized.endsWith(`/${expectedPath}`) ||
        normalized.startsWith(`${expectedPath}/`) ||
        normalized.includes(`/${expectedPath}/`)
    );
}

export function checkCustomComponents(
    widget,
    sources,
    relativeDocsFile,
    errors,
) {
    const inventory = collectInventory(sources, "CUSTOM_COMPONENTS");
    if (!inventory.found) {
        errors.push({
            file: relativeDocsFile,
            line: 1,
            message: "Widget docs files are missing CUSTOM_COMPONENTS.",
        });
        return;
    }
    const entries = inventory.entries;
    for (const folder of componentFolders(widget)) {
        const documented = entries.some((entry) =>
            includesPath(entry.path, folder),
        );
        if (!documented) {
            errors.push({
                file: relativeDocsFile,
                line: 1,
                message: `CUSTOM_COMPONENTS is missing ${folder}.`,
            });
        }
    }
    const rootComponent = `src/app/${widget.name}.ts`;
    const rootDocumented = entries.some((entry) =>
        includesPath(entry.path, rootComponent),
    );
    if (!rootDocumented) {
        errors.push({
            file: relativeDocsFile,
            line: 1,
            message: `CUSTOM_COMPONENTS is missing the root widget component ${widget.relativeRoot}/${rootComponent}.`,
        });
    }
    const marker = "src/app/components/";
    for (const entry of entries) {
        const normalized = String(entry.path ?? "").replace(/\\/g, "/");
        const markerIndex = normalized.indexOf(marker);
        if (markerIndex === -1) {
            continue;
        }
        const rest = normalized.slice(markerIndex + marker.length);
        const folder = rest.split("/")[0];
        if (
            folder &&
            !fs.existsSync(
                path.join(
                    widget.root,
                    "src",
                    "app",
                    "components",
                    folder,
                ),
            )
        ) {
            errors.push({
                file: relativeDocsFile,
                line: 1,
                message: `CUSTOM_COMPONENTS lists ${marker}${folder}, which does not exist.`,
            });
        }
    }
}
