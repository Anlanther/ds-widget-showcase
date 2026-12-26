export function readContainedName(source) {
    return source.match(/\bname:\s*["']([^"']+)["']/)?.[1];
}

export function readDevServerPort(source) {
    const raw = source.match(
        /devServer\s*:\s*\{[\s\S]*?\bport\s*:\s*(\d+)/,
    )?.[1];
    return raw === undefined ? NaN : Number(raw);
}
