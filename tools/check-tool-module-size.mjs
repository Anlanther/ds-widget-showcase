import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { toPosixPath } from "./shared/text/text.mjs";

export const RUNTIME_MODULE_LINE_CEILING = 250;

export const OVERSIZED_MODULE_ALLOWLIST = new Set([]);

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

function walkRuntimeModules(directory, results = []) {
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
            walkRuntimeModules(entryPath, results);
        } else if (
            entry.isFile() &&
            entry.name.endsWith(".mjs") &&
            !entry.name.endsWith(".test.mjs")
        ) {
            results.push(entryPath);
        }
    }
    return results;
}

export function countLines(source) {
    let lines = 0;
    for (const character of source) {
        if (character === "\n") {
            lines++;
        }
    }
    return source.length > 0 && !source.endsWith("\n") ? lines + 1 : lines;
}

export function findOversizedRuntimeModules(
    workspaceRoot,
    {
        ceiling = RUNTIME_MODULE_LINE_CEILING,
        allowlist = OVERSIZED_MODULE_ALLOWLIST,
    } = {},
) {
    const allowed = new Set(allowlist);
    return walkRuntimeModules(path.join(workspaceRoot, "tools"))
        .map((filePath) => ({
            file: toPosixPath(path.relative(workspaceRoot, filePath)),
            lines: countLines(fs.readFileSync(filePath, "utf8")),
        }))
        .filter((entry) => entry.lines > ceiling && !allowed.has(entry.file))
        .sort(
            (first, second) =>
                second.lines - first.lines ||
                first.file.localeCompare(second.file),
        );
}

const workspaceRoot = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    "..",
);

if (import.meta.main) {
    const oversized = findOversizedRuntimeModules(workspaceRoot);
    if (oversized.length > 0) {
        console.error(
            `[tools] Runtime tool modules above ${RUNTIME_MODULE_LINE_CEILING} lines:`,
        );
        for (const entry of oversized) {
            console.error(`  ${entry.file} (${entry.lines})`);
        }
        process.exitCode = 1;
    } else {
        console.log(
            `[tools] All runtime tool modules are at or below ${RUNTIME_MODULE_LINE_CEILING} lines.`,
        );
    }
}
