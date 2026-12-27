export interface DsIconDefinition {
    viewBox?: string;
    paths: readonly string[];
    filled?: boolean;
}

export type DsIconRegistry = Readonly<Record<string, DsIconDefinition>>;

export function deepFreeze<T>(value: T): T {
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

export function assertUniqueIconNames(
    categories: Readonly<Record<string, DsIconRegistry>>,
): void {
    const seen = new Set<string>();
    for (const [category, icons] of Object.entries(categories)) {
        for (const name of Object.keys(icons)) {
            if (seen.has(name)) {
                throw new Error(
                    `[design-system] Duplicate icon "${name}" in category "${category}".`,
                );
            }
            seen.add(name);
        }
    }
}
