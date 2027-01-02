import { decodeStringLiteral, findMatching } from "./string-literal.mjs";

function lineAt(source, index) {
    return source.slice(0, index).split("\n").length;
}

function metaRegion(source) {
    const metaStart = source.search(/\b(?:const|let|var)\s+meta\b/);
    const exportDefaultStart = source.indexOf(
        "export default",
        metaStart >= 0 ? metaStart : 0,
    );
    return {
        metaStart,
        region:
            metaStart >= 0
                ? source.slice(
                      metaStart,
                      exportDefaultStart > metaStart
                          ? exportDefaultStart
                          : source.length,
                  )
                : source,
    };
}

export function extractMetaDescriptionComponent(source) {
    const { metaStart, region } = metaRegion(source);
    const match =
        /docs\s*:\s*\{[\s\S]*?description\s*:\s*\{[\s\S]*?component\s*:\s*/.exec(
            region,
        );
    if (!match) {
        return { found: false, line: 1 };
    }
    const valueStart = match.index + match[0].length;
    const rest = region.slice(valueStart);
    const absoluteLine = lineAt(
        source,
        (metaStart >= 0 ? metaStart : 0) + match.index,
    );
    const first = rest[0];
    if (first === "`" || first === '"' || first === "'") {
        let escaped = false;
        let end = 1;
        for (; end < rest.length; end += 1) {
            const character = rest[end];
            if (escaped) {
                escaped = false;
                continue;
            }
            if (character === "\\") {
                escaped = true;
                continue;
            }
            if (character === first) {
                break;
            }
        }
        const raw = rest.slice(0, end + 1);
        return {
            found: true,
            line: absoluteLine,
            value: decodeStringLiteral(raw),
            raw,
        };
    }
    const end = rest.search(/[\n,}]/);
    const raw = rest.slice(0, end === -1 ? rest.length : end).trim();
    return {
        found: true,
        line: absoluteLine,
        value: decodeStringLiteral(raw),
        raw,
    };
}

export function extractMetaTitle(source) {
    const { metaStart, region } = metaRegion(source);
    const match = /\btitle\s*:\s*/.exec(region);
    if (!match) {
        return { found: false, line: 1 };
    }
    const rest = region.slice(match.index + match[0].length);
    const absoluteLine = lineAt(
        source,
        (metaStart >= 0 ? metaStart : 0) + match.index,
    );
    const first = rest[0];
    if (first !== `"` && first !== "'" && first !== "`") {
        return { found: false, line: absoluteLine };
    }
    let escaped = false;
    let end = 1;
    for (; end < rest.length; end += 1) {
        const character = rest[end];
        if (escaped) {
            escaped = false;
            continue;
        }
        if (character === "\\") {
            escaped = true;
            continue;
        }
        if (character === first) {
            break;
        }
    }
    return {
        found: true,
        line: absoluteLine,
        value: decodeStringLiteral(rest.slice(0, end + 1)),
    };
}

export function extractExportedComponentClasses(source) {
    const names = new Set();
    for (const match of source.matchAll(/@Component\s*\(/g)) {
        const openIndex = match.index + match[0].length - 1;
        const closeIndex = findMatching(source, openIndex, "(", ")");
        if (closeIndex === -1) {
            continue;
        }
        const afterDecorator = source.slice(closeIndex + 1);
        const classMatch = /\bexport\s+class\s+([A-Za-z0-9_$]+)/.exec(
            afterDecorator,
        );
        if (!classMatch) {
            continue;
        }
        const between = afterDecorator.slice(0, classMatch.index);
        if (/\b(?:export\s+)?class\s+/.test(between)) {
            continue;
        }
        names.add(classMatch[1]);
    }
    return [...names];
}

export function extractStoryExports(source) {
    const names = new Set();
    for (const match of source.matchAll(
        /export\s+(?:const|let|var|function|class)\s+([A-Za-z0-9_$]+)/g,
    )) {
        names.add(match[1]);
    }
    for (const match of source.matchAll(/export\s*\{([^}]*)\}/g)) {
        for (const part of match[1].split(",")) {
            const cleaned = part.trim();
            if (!cleaned || /^type\s+/.test(cleaned)) {
                continue;
            }
            const pieces = cleaned.split(/\s+as\s+/);
            const exported = (pieces[1] ?? pieces[0]).trim();
            if (exported) {
                names.add(exported);
            }
        }
    }
    return names;
}

export function extractDesignSystemImports(source) {
    const imports = [];
    for (const match of source.matchAll(
        /import\s+(type\s+)?\{([^{}]*)\}\s*from\s*["'](@design-system\/[^"']+)["']/g,
    )) {
        if (match[1]) {
            continue;
        }
        const packageName = match[3];
        for (const raw of match[2].split(",")) {
            const part = raw.trim();
            if (!part || /^type\s+/.test(part)) {
                continue;
            }
            const imported = part.split(/\s+as\s+/)[0].trim();
            if (/^Ds[A-Z]/.test(imported)) {
                imports.push({ packageName, className: imported });
            }
        }
    }
    return imports;
}

export function extractExportedTypeNames(source) {
    const names = new Set();
    for (const match of source.matchAll(
        /export\s+(?:type|interface)\s+([A-Za-z0-9_$]+)/g,
    )) {
        names.add(match[1]);
    }
    for (const match of source.matchAll(/export\s+type\s*\{([^}]*)\}/g)) {
        for (const part of match[1].split(",")) {
            const cleaned = part.trim();
            if (!cleaned) {
                continue;
            }
            const pieces = cleaned.split(/\s+as\s+/);
            const name = (pieces[1] ?? pieces[0]).trim();
            if (name) {
                names.add(name);
            }
        }
    }
    return names;
}
