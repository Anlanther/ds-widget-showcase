export function toConstantName(id) {
    return id
        .replace(/[^a-zA-Z0-9]+/g, "_")
        .replace(/^(\d)/, "_$1")
        .toUpperCase();
}

export function toKebabCase(value) {
    return value
        .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
        .replace(/([a-zA-Z])(\d)/g, "$1-$2")
        .toLowerCase();
}

export function toCustomProperties(prefix, values) {
    return Object.entries(values).map(
        ([key, value]) => `--${prefix}-${toKebabCase(key)}: ${value};`,
    );
}

function mergeDeep(base, override) {
    if (
        typeof base !== "object" ||
        base === null ||
        Array.isArray(base) ||
        typeof override !== "object" ||
        override === null ||
        Array.isArray(override)
    ) {
        return override;
    }
    const merged = { ...base };
    for (const [key, value] of Object.entries(override)) {
        merged[key] = mergeDeep(base[key], value);
    }
    return merged;
}

export function mergeDarkTokens(theme, dark) {
    return mergeDeep(theme, dark);
}

export function normalizeLibrary(library) {
    return {
        ...library,
        darkTokens: mergeDarkTokens(library.theme, library.dark),
        constantName: toConstantName(library.id),
        themeModuleName: `theme-${library.id}`,
    };
}
