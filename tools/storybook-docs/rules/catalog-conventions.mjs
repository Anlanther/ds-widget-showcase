export const CATALOG_PAGES_DIRECTORY = "libs/design-system/ui/storybook/pages";

export const CATALOG_INTRODUCTION_TITLE = "Introduction";

export function sanitizeTitle(title) {
    return title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+/, "")
        .replace(/-+$/, "");
}

export function docsIdForTitle(title) {
    return `${sanitizeTitle(title)}--docs`;
}

export function catalogCategoryForTitle(title) {
    return title.split("/")[0];
}

export function catalogOverviewTitle(category) {
    return `${category} Overview`;
}

export function catalogOverviewDocsId(category) {
    return docsIdForTitle(catalogOverviewTitle(category));
}

export function catalogPageFileName(category) {
    return `${sanitizeTitle(category)}.mdx`;
}

export function extractMdxMetaTitle(source) {
    const match = /<Meta\b[\s\S]*?\btitle\s*=\s*(?:"([^"]*)"|'([^']*)')/.exec(
        source,
    );
    if (!match) {
        return { found: false, line: 1 };
    }
    return {
        found: true,
        line: source.slice(0, match.index).split("\n").length,
        value: match[1] ?? match[2] ?? "",
    };
}

export function extractCatalogCardLinks(source) {
    const links = [];
    const pattern = /\bhref\s*=\s*(?:"([^"]+)"|'([^']+)')/g;
    for (const match of source.matchAll(pattern)) {
        const href = match[1] ?? match[2] ?? "";
        const prefix = "?path=/docs/";
        if (!href.startsWith(prefix)) {
            continue;
        }
        links.push({
            href,
            id: href.slice(prefix.length).split("#")[0],
            line: source.slice(0, match.index).split("\n").length,
        });
    }
    return links;
}

export function hasCatalogLink(source, docsId) {
    return source.includes(`?path=/docs/${docsId}`);
}
