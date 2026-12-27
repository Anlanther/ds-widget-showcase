export interface AppCategoryDefinition {
    readonly id: string;
    readonly label: string;
    readonly accentTone: string;
}

export interface AppCategoryRegistry {
    readonly schemaVersion: number;
    readonly defaultCategory: string;
    readonly categories: readonly AppCategoryDefinition[];
}

export const FALLBACK_APP_CATEGORY = "General";
export const FALLBACK_ACCENT_TONE = "neutral";

export const FALLBACK_APP_CATEGORY_REGISTRY: AppCategoryRegistry = {
    schemaVersion: 1,
    defaultCategory: FALLBACK_APP_CATEGORY,
    categories: [
        {
            id: "general",
            label: FALLBACK_APP_CATEGORY,
            accentTone: FALLBACK_ACCENT_TONE,
        },
    ],
};

function normalizeCategoryKey(value: string): string {
    return value.trim().toLowerCase();
}

export function canonicalAppCategory(
    registry: AppCategoryRegistry | undefined,
    value: unknown,
): string | undefined {
    if (!registry || typeof value !== "string") {
        return undefined;
    }
    const key = normalizeCategoryKey(value);
    if (key.length === 0) {
        return undefined;
    }
    return registry.categories.find(
        (category) => normalizeCategoryKey(category.label) === key,
    )?.label;
}

export function isAppCategory(
    registry: AppCategoryRegistry | undefined,
    value: unknown,
): value is string {
    return canonicalAppCategory(registry, value) !== undefined;
}

export function resolveAppCategoryAccentTone(
    registry: AppCategoryRegistry | undefined,
    category: unknown,
): string {
    if (!registry || typeof category !== "string") {
        return FALLBACK_ACCENT_TONE;
    }
    const key = normalizeCategoryKey(category);
    if (key.length === 0) {
        return FALLBACK_ACCENT_TONE;
    }
    return (
        registry.categories.find(
            (item) => normalizeCategoryKey(item.label) === key,
        )?.accentTone ?? FALLBACK_ACCENT_TONE
    );
}
