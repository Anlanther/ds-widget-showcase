export function normalizeRemoteOrigin(value) {
    if (typeof value !== "string") {
        return undefined;
    }
    try {
        const url = new URL(value);
        if (url.origin !== value.replace(/\/+$/, "")) {
            return undefined;
        }
        return url.origin;
    } catch {
        return undefined;
    }
}
