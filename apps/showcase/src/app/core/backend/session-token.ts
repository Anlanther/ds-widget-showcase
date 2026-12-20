let activeSessionToken: string | null = null;

export function readSessionToken(): string | null {
    return activeSessionToken;
}

export function writeSessionToken(token: string | undefined): void {
    if (token) {
        activeSessionToken = token;
    }
}

export function clearSessionToken(): void {
    activeSessionToken = null;
}
