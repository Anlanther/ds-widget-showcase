const ALL_SELECTION_TOKENS = new Set(["all", "*"]);

export function splitSelectionTokens(value) {
    if (value === undefined || value === null) {
        return [];
    }
    const values = Array.isArray(value) ? value : [value];
    return values
        .flatMap((entry) => String(entry).split(","))
        .map((entry) => entry.trim())
        .filter((entry) => entry.length > 0);
}

export function isAllSelectionToken(token) {
    return ALL_SELECTION_TOKENS.has(String(token).toLowerCase());
}

export function isSelectionUnconstrained(tokens) {
    return (
        tokens.length === 0 ||
        tokens.some((token) => isAllSelectionToken(token))
    );
}
