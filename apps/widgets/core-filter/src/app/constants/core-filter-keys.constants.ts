import type { CoreFilterKey } from "../models/core-filter-option.model";

export const CORE_FILTER_KEYS: readonly CoreFilterKey[] = [
    "country",
    "date",
    "industry",
    "company",
    "rating",
];

const CORE_FILTER_KEY_SET: ReadonlySet<string> = new Set(CORE_FILTER_KEYS);

export function isCoreFilterKey(value: unknown): value is CoreFilterKey {
    return typeof value === "string" && CORE_FILTER_KEY_SET.has(value);
}
