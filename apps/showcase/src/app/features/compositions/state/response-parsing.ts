export type ResponseRecord = Record<string, unknown>;

function isRecord(value: unknown): value is ResponseRecord {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function isNonEmptyString(value: unknown): value is string {
    return typeof value === "string" && value.trim().length > 0;
}

export function isStringArray(value: unknown): value is readonly string[] {
    return Array.isArray(value) && value.every(isNonEmptyString);
}

export function isInteger(value: unknown): value is number {
    return typeof value === "number" && Number.isInteger(value);
}

export function isIntegerAtLeast(
    value: unknown,
    minimum: number,
): value is number {
    return isInteger(value) && value >= minimum;
}

export function trimAll(values: readonly string[]): readonly string[] {
    return values.map((value) => value.trim());
}

export function requireParsed<T>(value: T | undefined, message: string): T {
    if (value === undefined) {
        throw new Error(message);
    }
    return value;
}

export function parseRecord<T>(
    value: unknown,
    parse: (record: ResponseRecord) => T | undefined,
): T | undefined {
    return isRecord(value) ? parse(value) : undefined;
}

export function parseList<T>(
    value: unknown,
    parseItem: (item: unknown) => T | undefined,
): readonly T[] | undefined {
    if (!Array.isArray(value)) {
        return undefined;
    }
    const parsed: T[] = [];
    for (const item of value) {
        const result = parseItem(item);
        if (result === undefined) {
            return undefined;
        }
        parsed.push(result);
    }
    return parsed;
}

export function parsePayload<T>(
    value: unknown,
    parse: (record: ResponseRecord) => T | undefined,
    message: string,
): T {
    return requireParsed(parseRecord(value, parse), message);
}
