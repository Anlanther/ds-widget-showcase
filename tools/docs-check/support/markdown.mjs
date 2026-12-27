import path from "node:path";

export const MARKDOWN_LINK_PATTERN =
    /!?\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;
export const ADR_LINK_PATTERN = /\[[^\]]*\]\(([^)\s]+)\)/g;

export function stripFencedCodeBlocks(source) {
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

export function getVisibleMarkdownLines(source) {
    return stripFencedCodeBlocks(source).map(stripInlineCode);
}

export function splitTableRow(line) {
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

export function isSeparatorRow(cells) {
    return cells.every((cell) => /^:?-{3,}:?$/.test(cell.replace(/\s/g, "")));
}

export function parseTables(lines) {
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

export function extractMarkdownLink(cell) {
    const match = cell.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (!match) {
        return null;
    }
    return { label: match[1], target: match[2] };
}

export function isLocalLinkTarget(target) {
    if (!target || target.startsWith("#") || target.startsWith("//")) {
        return false;
    }
    return !/^[a-z][a-z0-9+.-]*:/i.test(target);
}

function stripLinkSuffix(target) {
    return target.split("#")[0].split("?")[0];
}

export function resolveLocalLink(fromFile, target) {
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

export function isInside(parentDirectory, candidate) {
    const relative = path.relative(parentDirectory, candidate);
    return (
        relative.length > 0 &&
        !relative.startsWith("..") &&
        !path.isAbsolute(relative)
    );
}

export function isDocsIndexPath(filePath) {
    return (
        path.basename(filePath) === "index.md" &&
        path.basename(path.dirname(filePath)) === "docs"
    );
}

export function collectLineLinks(lines, pattern = MARKDOWN_LINK_PATTERN) {
    const regex = new RegExp(pattern.source, pattern.flags);
    const links = [];
    for (let index = 0; index < lines.length; index += 1) {
        for (const match of lines[index].matchAll(regex)) {
            links.push({ target: match[1], line: index + 1 });
        }
    }
    return links;
}
