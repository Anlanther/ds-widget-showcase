import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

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
const DASH_PATTERN = /[\u2013\u2014]/u;
const REQUIRED_COLUMNS = ["Document", "Summary", "Read when"];

function toPosixPath(value) {
    return value.split(path.sep).join("/");
}

function stripFencedCodeBlocks(source) {
    const lines = source.split(/\r?\n/);
    let fence;
    return lines.map((line) => {
        const trimmed = line.trimStart();
        const marker = trimmed.startsWith("```")
            ? "```"
            : trimmed.startsWith("~~~")
              ? "~~~"
              : undefined;
        if (marker) {
            if (!fence) {
                fence = marker;
                return "";
            }
            if (fence === marker) {
                fence = undefined;
                return "";
            }
        }
        return fence ? "" : line;
    });
}

function stripInlineCode(value) {
    return value.replace(/`[^`]*`/g, (match) => " ".repeat(match.length));
}

function getVisibleMarkdownLines(source) {
    return stripFencedCodeBlocks(source).map(stripInlineCode);
}

function walkMarkdownFiles(directory, results = []) {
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
            walkMarkdownFiles(entryPath, results);
        } else if (entry.isFile() && entry.name.endsWith(".md")) {
            results.push(entryPath);
        }
    }
    return results;
}

function findDocsIndexes(workspaceRoot) {
    return walkMarkdownFiles(workspaceRoot).filter(
        (filePath) =>
            path.basename(filePath) === "index.md" &&
            path.basename(path.dirname(filePath)) === "docs",
    );
}

function splitTableRow(line) {
    const trimmed = line.trim();
    if (!trimmed.startsWith("|")) {
        return null;
    }
    const withoutLeading = trimmed.slice(1);
    const cells = [];
    let current = "";
    let escaped = false;
    for (let index = 0; index < withoutLeading.length; index += 1) {
        const character = withoutLeading[index];
        if (escaped) {
            current += character;
            escaped = false;
            continue;
        }
        if (character === "\\") {
            current += character;
            escaped = true;
            continue;
        }
        if (character === "|") {
            cells.push(current.trim());
            current = "";
            continue;
        }
        current += character;
    }
    if (current.trim().length > 0) {
        cells.push(current.trim());
    }
    return cells;
}

function isSeparatorRow(cells) {
    return cells.every((cell) => /^:?-{3,}:?$/.test(cell.replace(/\s/g, "")));
}

function parseTables(lines) {
    const tables = [];
    let current = [];
    let startLine = 0;
    let startSection = null;
    let currentSection = null;
    for (let index = 0; index < lines.length; index += 1) {
        const line = lines[index];
        const headingMatch = line.trim().match(/^##\s+(.+)$/);
        if (headingMatch && current.length === 0) {
            currentSection = headingMatch[1].trim();
        }
        const cells = splitTableRow(line);
        if (cells) {
            if (current.length === 0) {
                startLine = index + 1;
                startSection = currentSection;
            }
            current.push({ cells, line: index + 1 });
            continue;
        }
        if (current.length > 0) {
            tables.push({ rows: current, startLine, section: startSection });
            current = [];
        }
    }
    if (current.length > 0) {
        tables.push({ rows: current, startLine, section: startSection });
    }
    return tables;
}

function extractMarkdownLink(cell) {
    const match = cell.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (!match) {
        return null;
    }
    return { label: match[1], target: match[2] };
}

function isLocalLinkTarget(target) {
    if (!target || target.startsWith("#") || target.startsWith("//")) {
        return false;
    }
    return !/^[a-z][a-z0-9+.-]*:/i.test(target);
}

function stripLinkSuffix(target) {
    return target.split("#")[0].split("?")[0];
}

function resolveLocalLink(fromFile, target) {
    const cleanTarget = stripLinkSuffix(target);
    if (!cleanTarget) {
        return null;
    }
    try {
        return path.resolve(
            path.dirname(fromFile),
            decodeURIComponent(cleanTarget),
        );
    } catch {
        return path.resolve(path.dirname(fromFile), cleanTarget);
    }
}

function isInside(parentDirectory, candidate) {
    const relative = path.relative(parentDirectory, candidate);
    return (
        relative.length > 0 &&
        !relative.startsWith("..") &&
        !path.isAbsolute(relative)
    );
}

function isDocsIndexPath(filePath) {
    return (
        path.basename(filePath) === "index.md" &&
        path.basename(path.dirname(filePath)) === "docs"
    );
}

function hasProjectManifest(directory) {
    return (
        fs.existsSync(path.join(directory, "project.json")) ||
        fs.existsSync(path.join(directory, "package.json"))
    );
}

function classifyDocsIndex(workspaceRoot, indexPath) {
    const rootIndex = path.resolve(workspaceRoot, "docs", "index.md");
    if (path.resolve(indexPath) === rootIndex) {
        return "root";
    }
    const packageRoot = path.dirname(path.dirname(indexPath));
    return hasProjectManifest(packageRoot) ? "package" : "group";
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

function collectLocalLinks(filePath) {
    const source = fs.readFileSync(filePath, "utf8");
    const lines = getVisibleMarkdownLines(source);
    const links = [];
    for (let index = 0; index < lines.length; index += 1) {
        const line = lines[index];
        const linkPattern = /!?\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;
        for (const match of line.matchAll(linkPattern)) {
            const target = match[1];
            if (!isLocalLinkTarget(target)) {
                continue;
            }
            const resolved = resolveLocalLink(filePath, target);
            if (resolved) {
                links.push({
                    target,
                    resolved: path.resolve(resolved),
                    line: index + 1,
                });
            }
        }
    }
    return links;
}

function listDocsSiblingFiles(docsDirectory) {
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
                if (!(
                    path.dirname(entryPath) === docsDirectory &&
                    entry.name === "index.md"
                )) {
                    results.push(entryPath);
                }
            }
        }
    };
    walk(docsDirectory);
    return results;
}

function checkMarkdownLinks(filePath, lines, errors) {
    const relativeFile = toPosixPath(filePath);
    for (let index = 0; index < lines.length; index += 1) {
        const line = lines[index];
        const linkPattern = /!?\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;
        for (const match of line.matchAll(linkPattern)) {
            const target = match[1];
            if (!isLocalLinkTarget(target)) {
                continue;
            }
            const resolved = resolveLocalLink(filePath, target);
            if (resolved && !fs.existsSync(resolved)) {
                errors.push({
                    file: relativeFile,
                    line: index + 1,
                    message: `Markdown link target "${target}" does not exist.`,
                });
            }
        }
    }
}

function checkDashCharacters(filePath, lines, errors) {
    const relativeFile = toPosixPath(filePath);
    for (let index = 0; index < lines.length; index += 1) {
        if (DASH_PATTERN.test(lines[index])) {
            errors.push({
                file: relativeFile,
                line: index + 1,
                message:
                    "Repository Markdown must not contain em or en dash characters.",
            });
        }
    }
}

function checkIndex(workspaceRoot, indexPath, errors) {
    const docsDirectory = path.dirname(indexPath);
    const relativeIndex = toPosixPath(path.relative(workspaceRoot, indexPath));
    const kind = classifyDocsIndex(workspaceRoot, indexPath);
    const source = fs.readFileSync(indexPath, "utf8");
    const visibleLines = getVisibleMarkdownLines(source);
    const tables = parseTables(visibleLines);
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
    if (documentTables.length === 0) {
        const docsFiles = listDocsSiblingFiles(docsDirectory);
        if (docsFiles.length > 0) {
            errors.push({
                file: relativeIndex,
                line: 1,
                message:
                    "Documentation index has no Document, Summary and Read when table.",
            });
        }
        return;
    }
    const listedInsideDocs = new Map();
    const allLinkTargets = new Map();
    for (const table of documentTables) {
        for (const row of table.rows.slice(1)) {
            if (isSeparatorRow(row.cells)) {
                continue;
            }
            if (row.cells.length < REQUIRED_COLUMNS.length) {
                errors.push({
                    file: relativeIndex,
                    line: row.line,
                    message:
                        "Documentation index row must have Document, Summary and Read when cells.",
                });
                continue;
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
                continue;
            }
            const resolved = resolveLocalLink(indexPath, link.target);
            if (!resolved || !fs.existsSync(resolved)) {
                errors.push({
                    file: relativeIndex,
                    line: row.line,
                    message: `Documentation index link "${link.target}" does not exist.`,
                });
                continue;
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
                    message:
                        "Read when must be a short trigger ending with a period.",
                });
            }
            const normalizedTarget = path.resolve(resolved);
            const targetKind = isDocsIndexPath(normalizedTarget)
                ? classifyDocsIndex(workspaceRoot, normalizedTarget)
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
    }
    const expectedFiles = listDocsSiblingFiles(docsDirectory).map((filePath) =>
        path.resolve(filePath),
    );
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

function checkRootAdrIndex(workspaceRoot, errors) {
    const adrDirectory = path.join(workspaceRoot, "docs", "adr");
    const rootIndex = path.join(workspaceRoot, "docs", "index.md");
    if (!fs.existsSync(adrDirectory) || !fs.existsSync(rootIndex)) {
        return;
    }
    const actualAdrFiles = fs
        .readdirSync(adrDirectory)
        .filter((name) => name.endsWith(".md"))
        .sort();
    const source = fs.readFileSync(rootIndex, "utf8");
    const lines = getVisibleMarkdownLines(source);
    const linkedAdrFiles = new Set();
    for (const line of lines) {
        const linkPattern = /\[[^\]]*\]\(([^)\s]+)\)/g;
        for (const match of line.matchAll(linkPattern)) {
            const target = match[1];
            if (!isLocalLinkTarget(target)) {
                continue;
            }
            const resolved = resolveLocalLink(rootIndex, target);
            if (resolved && isInside(adrDirectory, path.resolve(resolved))) {
                linkedAdrFiles.add(path.basename(resolved));
            }
        }
    }
    for (const file of actualAdrFiles) {
        if (!linkedAdrFiles.has(file)) {
            errors.push({
                file: "docs/index.md",
                line: 1,
                message: `ADR index is missing "${file}".`,
            });
        }
    }
    for (const linked of linkedAdrFiles) {
        if (!actualAdrFiles.includes(linked)) {
            errors.push({
                file: "docs/index.md",
                line: 1,
                message: `ADR index references missing "${linked}".`,
            });
        }
    }
}

function checkDocsHierarchy(workspaceRoot, indexFiles, errors) {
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

function findProjectRoots(workspaceRoot) {
    const results = [];
    const walk = (directory) => {
        if (!fs.existsSync(directory)) {
            return;
        }
        if (fs.existsSync(path.join(directory, "project.json"))) {
            results.push(path.resolve(directory));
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
            walk(path.join(directory, entry.name));
        }
    };
    for (const rootName of ["apps", "libs", "tools"]) {
        walk(path.join(workspaceRoot, rootName));
    }
    return results;
}

function checkProjectDocsCoverage(workspaceRoot, errors) {
    for (const projectRoot of findProjectRoots(workspaceRoot)) {
        const relativeProject = toPosixPath(
            path.relative(workspaceRoot, projectRoot),
        );
        if (!fs.existsSync(path.join(projectRoot, "README.md"))) {
            errors.push({
                file: `${relativeProject}/README.md`,
                line: 1,
                message: "Nx project is missing README.md.",
            });
        }
        if (!fs.existsSync(path.join(projectRoot, "docs", "index.md"))) {
            errors.push({
                file: `${relativeProject}/docs/index.md`,
                line: 1,
                message: "Nx project is missing docs/index.md.",
            });
        }
    }
}

function checkPackageReadme(workspaceRoot, indexPath, errors) {
    const kind = classifyDocsIndex(workspaceRoot, indexPath);
    if (kind === "group") {
        return;
    }
    const packageRoot =
        kind === "root"
            ? path.resolve(workspaceRoot)
            : path.dirname(path.dirname(indexPath));
    const readmePath = path.join(packageRoot, "README.md");
    if (!fs.existsSync(readmePath)) {
        errors.push({
            file: toPosixPath(path.relative(workspaceRoot, readmePath)),
            line: 1,
            message: "Package with a docs index is missing README.md.",
        });
        return;
    }
    const readme = fs.readFileSync(readmePath, "utf8");
    if (
        !/\]\(\.\/docs\/index\.md\)/.test(readme) &&
        !/\]\(docs\/index\.md\)/.test(readme)
    ) {
        errors.push({
            file: toPosixPath(path.relative(workspaceRoot, readmePath)),
            line: 1,
            message: "README.md must link to its sibling docs/index.md.",
        });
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
        checkIndex(workspaceRoot, indexPath, errors);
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

function formatError(error) {
    return `[docs] ${error.file}:${error.line} ${error.message}`;
}

const workspaceRoot = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    "../..",
);

if (
    process.argv[1] &&
    import.meta.url === pathToFileURL(process.argv[1]).href
) {
    const errors = checkRepository(workspaceRoot);
    if (errors.length > 0) {
        console.error("[docs] Documentation check failed:");
        for (const error of errors) {
            console.error(`  ${formatError(error)}`);
        }
        process.exitCode = 1;
    } else {
        console.log(
            "[docs] Documentation indexes, links and Markdown style are consistent.",
        );
    }
}
