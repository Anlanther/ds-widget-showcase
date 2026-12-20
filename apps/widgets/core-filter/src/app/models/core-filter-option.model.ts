export type CoreFilterKey =
    | "country"
    | "date"
    | "industry"
    | "company"
    | "rating";

export type CoreRatingLetter = "a" | "b" | "c";

export type CoreRatingValue = Readonly<Record<CoreRatingLetter, boolean>>;

export interface CoreFilterValueMap {
    readonly country: readonly string[];
    readonly date: string | null;
    readonly industry: string;
    readonly company: readonly string[];
    readonly rating: CoreRatingValue;
}

export type CoreSavedFilters = Partial<CoreFilterValueMap>;

export interface CoreFilterConfig {
    readonly displayName: string;
    readonly expanded?: boolean;
    readonly fullHeight?: boolean;
}

export interface CoreFilterEntry<TKey extends CoreFilterKey, TValue> {
    readonly key: TKey;
    readonly value: TValue;
    readonly config: CoreFilterConfig;
}

export type CoreActiveFilterEntry =
    | CoreFilterEntry<"country", readonly string[]>
    | CoreFilterEntry<"date", string | null>
    | CoreFilterEntry<"industry", string>
    | CoreFilterEntry<"company", readonly string[]>
    | CoreFilterEntry<"rating", CoreRatingValue>;

export interface CoreRatingOption {
    readonly key: CoreRatingLetter;
    readonly label: string;
}

export interface CoreFilterBroadcastPayload {
    readonly key: CoreFilterKey;
    readonly displayName: string;
    readonly summary: string;
}

export function isCoreFilterValue(
    key: CoreFilterKey,
    value: unknown,
): boolean {
    switch (key) {
        case "country":
        case "company":
            return isStringArray(value);
        case "date":
            return value === null || typeof value === "string";
        case "industry":
            return typeof value === "string";
        case "rating":
            return isCoreRatingValue(value);
    }
}

export function isCoreRatingValue(value: unknown): value is CoreRatingValue {
    if (!isRecord(value)) {
        return false;
    }
    return (
        typeof value["a"] === "boolean" &&
        typeof value["b"] === "boolean" &&
        typeof value["c"] === "boolean"
    );
}

function isStringArray(value: unknown): value is readonly string[] {
    return (
        Array.isArray(value) &&
        value.every((item) => typeof item === "string")
    );
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null;
}
