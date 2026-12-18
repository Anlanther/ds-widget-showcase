import {
    GENERATED_DEFAULT_THEME_DARK_TOKENS,
    GENERATED_DEFAULT_THEME_ID,
    GENERATED_DEFAULT_THEME_TOKENS,
    GENERATED_DENSITY_SCALES,
    GENERATED_THEME_DEFINITIONS,
    type GeneratedDsThemeId,
} from "./generated/themes";
import {
    DsDensity,
    DsDensityScales,
    DsThemeDefinition,
    DsThemeTokens,
} from "./types";

function deepFreeze<T>(value: T): T {
    if (
        value !== null &&
        typeof value === "object" &&
        !Object.isFrozen(value)
    ) {
        Object.freeze(value);
        for (const nested of Object.values(value as Record<string, unknown>)) {
            deepFreeze(nested);
        }
    }
    return value;
}

export type DsThemeId = GeneratedDsThemeId;

export const DS_DEFAULT_THEME_ID: DsThemeId = GENERATED_DEFAULT_THEME_ID;

export const DS_DEFAULT_THEME_TOKENS: DsThemeTokens = deepFreeze(
    GENERATED_DEFAULT_THEME_TOKENS,
);

export const DS_DEFAULT_THEME_DARK_TOKENS: DsThemeTokens = deepFreeze(
    GENERATED_DEFAULT_THEME_DARK_TOKENS,
);

export const DS_DEFAULT_DENSITY_SCALES: DsDensityScales = deepFreeze(
    GENERATED_DENSITY_SCALES,
);

export const DS_THEMES: readonly DsThemeDefinition[] = deepFreeze(
    GENERATED_THEME_DEFINITIONS,
);

export const DS_THEME_IDS: readonly DsThemeId[] = DS_THEMES.map(
    (theme) => theme.id as DsThemeId,
);

const THEME_BY_ID = new Map<string, DsThemeDefinition>(
    DS_THEMES.map((theme) => [theme.id, theme]),
);

const DEFAULT_THEME = THEME_BY_ID.get(DS_DEFAULT_THEME_ID) ?? DS_THEMES[0];

export function getDsTheme(id: string): DsThemeDefinition {
    return THEME_BY_ID.get(id) ?? DEFAULT_THEME;
}

export function isDsThemeId(value: string): value is DsThemeId {
    return THEME_BY_ID.has(value);
}

export const DS_DENSITY_SIZE_LABELS: Record<DsDensity, string> = {
    sm: "16px",
    md: "24px",
    lg: "32px",
};
