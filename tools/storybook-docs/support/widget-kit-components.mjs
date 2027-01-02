import fs from "node:fs";
import path from "node:path";
import { extractExportedComponentClasses } from "./source-parsing.mjs";

function resolveRelativeModule(fromFile, specifier) {
    const base = path.resolve(path.dirname(fromFile), specifier);
    const candidates = [
        base,
        `${base}.ts`,
        `${base}.tsx`,
        path.join(base, "index.ts"),
        path.join(base, "index.tsx"),
    ];
    return candidates.find((candidate) => fs.existsSync(candidate));
}

function exportedModuleSpecifiers(source) {
    const specifiers = [];
    for (const match of source.matchAll(
        /export\s+(?:type\s+)?(?:\*|\{[^}]*\})\s+from\s+["'](\.[^"']+)["']/g,
    )) {
        specifiers.push(match[1]);
    }
    return specifiers;
}

export function discoverPublicComponentFiles(packageRoot) {
    const entryFile = path.join(packageRoot, "src", "index.ts");
    if (!fs.existsSync(entryFile)) {
        return [];
    }
    const visited = new Set();
    const componentFiles = [];
    const visit = (filePath) => {
        const resolved = path.resolve(filePath);
        if (visited.has(resolved) || !fs.existsSync(resolved)) {
            return;
        }
        visited.add(resolved);
        const source = fs.readFileSync(resolved, "utf8");
        const components = extractExportedComponentClasses(source);
        if (components.length > 0) {
            componentFiles.push({
                filePath: resolved,
                components,
            });
        }
        for (const specifier of exportedModuleSpecifiers(source)) {
            const next = resolveRelativeModule(resolved, specifier);
            if (next) {
                visit(next);
            }
        }
    };
    visit(entryFile);
    return componentFiles;
}
