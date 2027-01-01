import { decodeStringLiteral } from "./string-literal.mjs";

function lineAt(source, index) {
    return source.slice(0, index).split("\n").length;
}

export function extractMetaDescriptionComponent(source) {
    const metaStart = source.search(/\b(?:const|let|var)\s+meta\b/);
    const exportDefaultStart = source.indexOf(
        "export default",
        metaStart >= 0 ? metaStart : 0,
    );
    const region =
        metaStart >= 0
            ? source.slice(
                  metaStart,
                  exportDefaultStart > metaStart
                      ? exportDefaultStart
                      : source.length,
              )
            : source;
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
