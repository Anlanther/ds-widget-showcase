import {
    DsColorScheme,
    DsDensity,
    DsThemeId,
    isDsThemeId,
} from "@design-system/ui";

export interface DesignSystemPreferences {
    readonly theme?: DsThemeId;
    readonly colorScheme?: DsColorScheme;
    readonly density?: DsDensity;
}

const THEME_STORAGE_KEY = "prism-theme";
const COLOR_SCHEME_STORAGE_KEY = "prism-color-scheme";
const DENSITY_STORAGE_KEY = "prism-density";

function readStoredValue(key: string): string | null {
    if (typeof localStorage === "undefined") {
        return null;
    }
    try {
        return localStorage.getItem(key);
    } catch {
        return null;
    }
}

function storeValue(key: string, value: string): void {
    if (typeof localStorage === "undefined") {
        return;
    }
    try {
        localStorage.setItem(key, value);
    } catch {
        // Storage can be unavailable in private or restricted contexts.
    }
}

export function readStoredDesignSystemPreferences(): DesignSystemPreferences {
    const theme = readStoredValue(THEME_STORAGE_KEY);
    const colorScheme = readStoredValue(COLOR_SCHEME_STORAGE_KEY);
    const density = readStoredValue(DENSITY_STORAGE_KEY);

    return {
        theme: theme && isDsThemeId(theme) ? theme : undefined,
        colorScheme:
            colorScheme === "light" || colorScheme === "dark"
                ? colorScheme
                : undefined,
        density:
            density === "sm" || density === "md" || density === "lg"
                ? density
                : undefined,
    };
}

export function storeDesignSystemTheme(theme: DsThemeId): void {
    storeValue(THEME_STORAGE_KEY, theme);
}

export function storeDesignSystemColorScheme(
    colorScheme: DsColorScheme,
): void {
    storeValue(COLOR_SCHEME_STORAGE_KEY, colorScheme);
}

export function storeDesignSystemDensity(density: DsDensity): void {
    storeValue(DENSITY_STORAGE_KEY, density);
}
