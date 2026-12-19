const PENDING_AUTHORIZATION_KEY = "showcase-oauth-pending";

export interface PendingOAuthRequest {
    readonly state: string;
    readonly codeVerifier: string;
    readonly codeChallenge: string;
    readonly redirectUri: string;
    readonly returnUrl: string;
    readonly createdAt: number;
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
    return typeof value === "string" && value.trim().length > 0;
}

export function sanitizeReturnUrl(url: string): string {
    if (!url.startsWith("/") || url.startsWith("//")) {
        return "/";
    }
    return url;
}

export function readPendingOAuthRequest(): PendingOAuthRequest | null {
    if (typeof sessionStorage === "undefined") {
        return null;
    }
    let raw: string | null;
    try {
        raw = sessionStorage.getItem(PENDING_AUTHORIZATION_KEY);
    } catch {
        return null;
    }
    if (!raw) {
        return null;
    }
    let parsed: unknown;
    try {
        parsed = JSON.parse(raw) as unknown;
    } catch {
        return null;
    }
    if (!isRecord(parsed)) {
        return null;
    }
    const state = parsed["state"];
    const codeVerifier = parsed["codeVerifier"];
    const codeChallenge = parsed["codeChallenge"];
    const redirectUri = parsed["redirectUri"];
    const returnUrl = parsed["returnUrl"];
    const createdAt = parsed["createdAt"];
    if (
        !isNonEmptyString(state) ||
        !isNonEmptyString(codeVerifier) ||
        !isNonEmptyString(codeChallenge) ||
        !isNonEmptyString(redirectUri) ||
        typeof returnUrl !== "string" ||
        typeof createdAt !== "number" ||
        !Number.isFinite(createdAt)
    ) {
        return null;
    }
    return {
        state,
        codeVerifier,
        codeChallenge,
        redirectUri,
        returnUrl: sanitizeReturnUrl(returnUrl),
        createdAt,
    };
}

export function storePendingOAuthRequest(request: PendingOAuthRequest): void {
    if (typeof sessionStorage === "undefined") {
        return;
    }
    try {
        sessionStorage.setItem(
            PENDING_AUTHORIZATION_KEY,
            JSON.stringify(request),
        );
    } catch {
        // Session storage can be unavailable in restricted contexts.
    }
}

export function clearPendingOAuthRequest(): void {
    if (typeof sessionStorage === "undefined") {
        return;
    }
    try {
        sessionStorage.removeItem(PENDING_AUTHORIZATION_KEY);
    } catch {
        // Session storage can be unavailable in restricted contexts.
    }
}
