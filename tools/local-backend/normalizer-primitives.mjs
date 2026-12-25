export function isRecord(value) {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function isNonEmptyString(value) {
    return typeof value === "string" && value.trim().length > 0;
}

export function isFiniteNumber(value) {
    return typeof value === "number" && Number.isFinite(value);
}
