import fs from "node:fs";
import path from "node:path";
import {
    ADR_LINK_PATTERN,
    collectLineLinks,
    getVisibleMarkdownLines,
    isInside,
    isLocalLinkTarget,
    resolveLocalLink,
} from "../support/markdown.mjs";

export function checkRootAdrIndex(workspaceRoot, errors) {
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
    for (const { target } of collectLineLinks(lines, ADR_LINK_PATTERN)) {
        if (!isLocalLinkTarget(target)) {
            continue;
        }
        const resolved = resolveLocalLink(rootIndex, target);
        if (resolved && isInside(adrDirectory, path.resolve(resolved))) {
            linkedAdrFiles.add(path.basename(resolved));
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
