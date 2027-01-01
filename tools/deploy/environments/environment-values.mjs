export function envValue(env, name, fallback) {
    const value = env[name];
    return typeof value === "string" && value.trim().length > 0
        ? value.trim()
        : fallback;
}

export function normalizeBasePath(value, label) {
    if (typeof value !== "string" || value.trim().length === 0) {
        throw new Error(`${label} must be a non-empty path.`);
    }
    const trimmed = value.trim();
    const withLeading = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
    return withLeading.endsWith("/") ? withLeading : `${withLeading}/`;
}

export function parseAuthMode(value, label) {
    if (value === "cookie" || value === "bearer") {
        return value;
    }
    throw new Error(
        `${label} must be "cookie" or "bearer", received "${value}".`,
    );
}
