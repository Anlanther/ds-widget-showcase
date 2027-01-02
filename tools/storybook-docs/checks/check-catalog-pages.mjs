import fs from "node:fs";
import path from "node:path";
import {
    CATALOG_INTRODUCTION_TITLE,
    CATALOG_PAGES_DIRECTORY,
    catalogCategoryForTitle,
    catalogOverviewDocsId,
    catalogOverviewTitle,
    catalogPageFileName,
    docsIdForTitle,
    extractCatalogCardLinks,
    extractMdxMetaTitle,
    hasCatalogLink,
} from "../rules/catalog-conventions.mjs";
import { extractMetaTitle } from "../support/source-parsing.mjs";
import { toPosixPath, walkFiles } from "../support/workspace-files.mjs";

const STORY_ROOTS = [
    ["libs", "design-system"],
    ["libs", "widget-kit"],
    ["libs", "widget-frame"],
    ["apps", "widgets"],
];

function discoverCategoryDocsIds(workspaceRoot) {
    const categories = new Map();
    for (const segments of STORY_ROOTS) {
        const root = path.join(workspaceRoot, ...segments);
        const storyFiles = walkFiles(root, (_filePath, name) =>
            name.endsWith(".stories.ts"),
        );
        for (const storyFile of storyFiles) {
            const source = fs.readFileSync(storyFile, "utf8");
            const title = extractMetaTitle(source);
            if (!title.found || !title.value.trim()) {
                continue;
            }
            const category = catalogCategoryForTitle(title.value);
            if (!categories.has(category)) {
                categories.set(category, new Set());
            }
            categories.get(category).add(docsIdForTitle(title.value));
        }
    }
    return categories;
}

function pageFile(workspaceRoot, fileName) {
    return path.join(workspaceRoot, CATALOG_PAGES_DIRECTORY, fileName);
}

function relativePage(workspaceRoot, fileName) {
    return toPosixPath(
        path.relative(workspaceRoot, pageFile(workspaceRoot, fileName)),
    );
}

function checkOverviewPage(workspaceRoot, category, expectedIds, errors) {
    const fileName = catalogPageFileName(category);
    const relativeFile = relativePage(workspaceRoot, fileName);
    const pagePath = pageFile(workspaceRoot, fileName);
    if (!fs.existsSync(pagePath)) {
        errors.push({
            file: relativeFile,
            line: 1,
            message: `Catalog overview page is missing for the "${category}" folder.`,
        });
        return;
    }
    const source = fs.readFileSync(pagePath, "utf8");
    const meta = extractMdxMetaTitle(source);
    const expectedTitle = catalogOverviewTitle(category);
    if (!meta.found || meta.value !== expectedTitle) {
        errors.push({
            file: relativeFile,
            line: meta.line,
            message: `Catalog overview page must set <Meta title="${expectedTitle}" />.`,
        });
    }
    const links = extractCatalogCardLinks(source);
    const linksById = new Map();
    for (const link of links) {
        if (!linksById.has(link.id)) {
            linksById.set(link.id, []);
        }
        linksById.get(link.id).push(link);
    }
    for (const expectedId of [...expectedIds].sort()) {
        const matches = linksById.get(expectedId) ?? [];
        if (matches.length === 0) {
            errors.push({
                file: relativeFile,
                line: 1,
                message: `Catalog overview page is missing a card linking to ${expectedId}.`,
            });
        } else if (matches.length > 1) {
            errors.push({
                file: relativeFile,
                line: matches[1].line,
                message: `Catalog overview page links to ${expectedId} more than once.`,
            });
        }
    }
    for (const link of links) {
        if (!expectedIds.has(link.id)) {
            errors.push({
                file: relativeFile,
                line: link.line,
                message: `Catalog overview page links to ${link.id}, which is not a docs entry in the "${category}" folder.`,
            });
        }
    }
}

function checkIntroductionPage(workspaceRoot, categories, errors) {
    const fileName = "introduction.mdx";
    const relativeFile = relativePage(workspaceRoot, fileName);
    const pagePath = pageFile(workspaceRoot, fileName);
    if (!fs.existsSync(pagePath)) {
        errors.push({
            file: relativeFile,
            line: 1,
            message: "Catalog introduction page is missing.",
        });
        return;
    }
    const source = fs.readFileSync(pagePath, "utf8");
    const meta = extractMdxMetaTitle(source);
    if (!meta.found || meta.value !== CATALOG_INTRODUCTION_TITLE) {
        errors.push({
            file: relativeFile,
            line: meta.line,
            message: `Catalog introduction page must set <Meta title="${CATALOG_INTRODUCTION_TITLE}" />.`,
        });
    }
    for (const category of [...categories].sort()) {
        const overviewId = catalogOverviewDocsId(category);
        if (!hasCatalogLink(source, overviewId)) {
            errors.push({
                file: relativeFile,
                line: 1,
                message: `Catalog introduction page is missing a link to the ${catalogOverviewTitle(category)} page.`,
            });
        }
    }
}

export function checkCatalogPages(workspaceRoot, errors) {
    const categories = discoverCategoryDocsIds(workspaceRoot);
    for (const [category, expectedIds] of [...categories].sort(
        ([first], [second]) => first.localeCompare(second),
    )) {
        checkOverviewPage(workspaceRoot, category, expectedIds, errors);
    }
    checkIntroductionPage(workspaceRoot, categories.keys(), errors);
}
