import fs from "node:fs";
import path from "node:path";
import { toPosixPath } from "../../shared/text/text.mjs";
import { classifyDocsIndex } from "../rules/index-placement-rules.mjs";
import { hasProjectManifest, IGNORED_DIRECTORIES } from "../support/workspace-files.mjs";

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

export function checkProjectDocsCoverage(workspaceRoot, errors) {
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

export function checkPackageReadme(workspaceRoot, indexPath, errors) {
    const kind = classifyDocsIndex(workspaceRoot, indexPath, {
        hasManifest: hasProjectManifest,
    });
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
