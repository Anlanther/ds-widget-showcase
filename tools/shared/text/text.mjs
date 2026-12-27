import path from "node:path";

export function compareText(first, second) {
    if (first < second) {
        return -1;
    }
    return first > second ? 1 : 0;
}

export function uniqueSorted(values) {
    return [...new Set(values)].sort(compareText);
}

export function toPosixPath(value) {
    return value.split(path.sep).join("/");
}

export function escapeMarkdownCell(value) {
    return String(value).replace(/\|/gu, "\\|");
}
