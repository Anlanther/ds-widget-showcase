export function isRecord(value) {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function isNonEmptyString(value) {
    return typeof value === "string" && value.trim().length > 0;
}

export function isNonNegativeInteger(value) {
    return typeof value === "number" && Number.isInteger(value) && value >= 0;
}

export function isPositiveInteger(value) {
    return typeof value === "number" && Number.isInteger(value) && value > 0;
}

export function hasProject(registry, projectId) {
    if (registry instanceof Map) {
        return registry.has(projectId);
    }
    return Object.hasOwn(registry ?? {}, projectId);
}
