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

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function parseDesignSystemPreferences(
    value: unknown,
): DesignSystemPreferences {
    if (!isRecord(value)) {
        return {};
    }
    const theme = value["theme"];
    const colorScheme = value["colorScheme"];
    const density = value["density"];
    return {
        theme:
            typeof theme === "string" && isDsThemeId(theme) ? theme : undefined,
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
