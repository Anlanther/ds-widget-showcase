import fs from "node:fs";
import path from "node:path";
import { decodeStringLiteral, findMatching } from "./string-literal.mjs";

function parseObjectProperties(objectText) {
    const properties = {};
    for (const match of objectText.matchAll(
        /([A-Za-z0-9_$]+)\s*:\s*(`(?:\\.|[^`\\])*`|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')/g,
    )) {
        properties[match[1]] = decodeStringLiteral(match[2]);
    }
    return properties;
}

export function extractArrayObjects(source, name) {
    const pattern = new RegExp(
        `(?:export\\s+)?const\\s+${name}\\b[^=]*=\\s*\\[`,
    );
    const match = pattern.exec(source);
    if (!match) {
        return undefined;
    }
    const arrayStart = match.index + match[0].length - 1;
    const arrayEnd = findMatching(source, arrayStart, "[", "]");
    if (arrayEnd === -1) {
        return undefined;
    }
    const body = source.slice(arrayStart + 1, arrayEnd);
    const objects = [];
    let index = 0;
    while (index < body.length) {
        if (body[index] === "{") {
            const objectEnd = findMatching(body, index, "{", "}");
            if (objectEnd === -1) {
                break;
            }
            objects.push(
                parseObjectProperties(body.slice(index, objectEnd + 1)),
            );
            index = objectEnd + 1;
            continue;
        }
        index += 1;
    }
    return objects;
}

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

export function collectRelativeSources(entryFile) {
    const sources = [];
    const visited = new Set();
    const visit = (filePath) => {
        const resolved = path.resolve(filePath);
        if (visited.has(resolved) || !fs.existsSync(resolved)) {
            return;
        }
        visited.add(resolved);
        const source = fs.readFileSync(resolved, "utf8");
        sources.push({ filePath: resolved, source });
        for (const match of source.matchAll(
            /from\s+["'](\.[^"']+)["']/g,
        )) {
            const next = resolveRelativeModule(resolved, match[1]);
            if (next) {
                visit(next);
            }
        }
    };
    visit(entryFile);
    return sources;
}
