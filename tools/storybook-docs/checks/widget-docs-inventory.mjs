import fs from "node:fs";
import path from "node:path";
import {
    collectRelativeSources,
    extractArrayObjects,
} from "../support/inventory-parsing.mjs";
import {
    extractDesignSystemImports,
    extractExportedTypeNames,
} from "../support/source-parsing.mjs";
import { toPosixPath, walkFiles } from "../support/workspace-files.mjs";
import { checkCustomComponents } from "./widget-custom-components.mjs";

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

function designSystemKey(packageName, className) {
    return `${packageName}:${className}`;
}

export function collectDesignSystemTypeNames(workspaceRoot) {
    const names = new Set();
    const files = walkFiles(
        path.join(workspaceRoot, "libs", "design-system"),
        (_filePath, fileName) => fileName.endsWith(".ts"),
    );
    for (const file of files) {
        const source = fs.readFileSync(file, "utf8");
        for (const name of extractExportedTypeNames(source)) {
            names.add(name);
        }
    }
    return names;
}

function widgetSourceDesignSystemImports(widget, typeNames) {
    const imports = new Map();
    const files = walkFiles(
        path.join(widget.root, "src"),
        (_filePath, fileName) =>
            fileName.endsWith(".ts") &&
            !fileName.endsWith(".spec.ts") &&
            !fileName.endsWith(".test.ts") &&
            !fileName.endsWith(".stories.ts"),
    );
    for (const file of files) {
        const source = fs.readFileSync(file, "utf8");
        for (const item of extractDesignSystemImports(source)) {
            if (typeNames.has(item.className)) {
                continue;
            }
            imports.set(
                designSystemKey(item.packageName, item.className),
                item,
            );
        }
    }
    return imports;
}

function checkDesignSystemInventory(
    widget,
    sources,
    relativeDocsFile,
    typeNames,
    errors,
) {
    const inventory = collectInventory(sources, "DESIGN_SYSTEM_COMPONENTS");
    if (!inventory.found) {
        errors.push({
            file: relativeDocsFile,
            line: 1,
            message: "Widget docs files are missing DESIGN_SYSTEM_COMPONENTS.",
        });
        return;
    }
    const documented = new Map();
    for (const entry of inventory.entries) {
        if (
            typeof entry.packageName === "string" &&
            typeof entry.className === "string"
        ) {
            documented.set(
                designSystemKey(entry.packageName, entry.className),
                entry,
            );
        }
    }
    const actual = widgetSourceDesignSystemImports(widget, typeNames);
    for (const [key, item] of actual) {
        if (!documented.has(key)) {
            errors.push({
                file: relativeDocsFile,
                line: 1,
                message: `DESIGN_SYSTEM_COMPONENTS is missing ${item.className} from ${item.packageName}.`,
            });
        }
    }
    for (const [key, item] of documented) {
        if (!actual.has(key)) {
            errors.push({
                file: relativeDocsFile,
                line: 1,
                message: `DESIGN_SYSTEM_COMPONENTS lists ${item.className} from ${item.packageName}, but ${widget.relativeRoot}/src does not import it.`,
            });
        }
    }
}

export function checkWidgetDocsInventories(
    widget,
    workspaceRoot,
    typeNames,
    errors,
) {
    const entryFile = path.join(
        widget.root,
        "storybook",
        `${widget.name}.docs.ts`,
    );
    const relativeDocsFile = toPosixPath(
        path.relative(workspaceRoot, entryFile),
    );
    if (!fs.existsSync(entryFile)) {
        errors.push({
            file: relativeDocsFile,
            line: 1,
            message: `Widget is missing storybook/${widget.name}.docs.ts.`,
        });
        return;
    }
    const sources = collectRelativeSources(entryFile);
    checkDesignSystemInventory(
        widget,
        sources,
        relativeDocsFile,
        typeNames,
        errors,
    );
    checkCustomComponents(widget, sources, relativeDocsFile, errors);
}
