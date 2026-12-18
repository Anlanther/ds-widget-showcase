import { DsColorScheme } from "@design-system/ui";

const COLOR_SCHEME_STORAGE_KEY = "showcase-color-scheme";

export function readStoredColorScheme(): DsColorScheme | undefined {
    if (typeof localStorage === "undefined") {
        return undefined;
    }
    try {
        const value = localStorage.getItem(COLOR_SCHEME_STORAGE_KEY);
        return value === "light" || value === "dark" ? value : undefined;
    } catch {
        return undefined;
    }
}

export function storeColorScheme(scheme: DsColorScheme): void {
    if (typeof localStorage === "undefined") {
        return;
    }
    try {
        localStorage.setItem(COLOR_SCHEME_STORAGE_KEY, scheme);
    } catch {
        // Storage can be unavailable in private or restricted contexts.
    }
}
