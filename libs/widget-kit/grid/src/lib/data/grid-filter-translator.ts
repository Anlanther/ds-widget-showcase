export class UnsupportedGridFilterError extends Error {
    constructor(
        readonly colId: string,
        message: string,
    ) {
        super(message);
        this.name = "UnsupportedGridFilterError";
    }
}

export type GridFilter =
    | {
          readonly kind: "text";
          readonly colId: string;
          readonly operator:
              | "contains"
              | "notContains"
              | "equals"
              | "notEqual"
              | "startsWith"
              | "endsWith"
              | "blank"
              | "notBlank";
          readonly value?: string;
      }
    | {
          readonly kind: "number";
          readonly colId: string;
          readonly operator:
              | "equals"
              | "notEqual"
              | "lessThan"
              | "lessThanOrEqual"
              | "greaterThan"
              | "greaterThanOrEqual"
              | "inRange";
          readonly value: number;
          readonly valueTo?: number;
      }
    | {
          readonly kind: "date";
          readonly colId: string;
          readonly operator:
              | "equals"
              | "notEqual"
              | "lessThan"
              | "greaterThan"
              | "inRange";
          readonly value: string;
          readonly valueTo?: string;
      };

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

function toNumber(value: unknown): number | undefined {
    if (typeof value === "number" && Number.isFinite(value)) {
        return value;
    }
    if (typeof value === "string" && value.trim().length > 0) {
        const parsed = Number(value);
        return Number.isFinite(parsed) ? parsed : undefined;
    }
    return undefined;
}

function translateOne(colId: string, raw: unknown): GridFilter | undefined {
    if (!isRecord(raw)) {
        return undefined;
    }
    if (raw["conditions"] !== undefined || raw["operator"] !== undefined) {
        throw new UnsupportedGridFilterError(
            colId,
            `Column "${colId}" uses a multi-condition filter that is not supported by the server query contract.`,
        );
    }
    const filterType = raw["filterType"];
    const type = raw["type"];
    if (typeof filterType !== "string" || typeof type !== "string") {
        return undefined;
    }
    if (filterType === "text") {
        if (type === "blank" || type === "notBlank") {
            return { kind: "text", colId, operator: type };
        }
        const value = raw["filter"];
        if (value === null || value === undefined || value === "") {
            return undefined;
        }
        if (
            type === "contains" ||
            type === "notContains" ||
            type === "equals" ||
            type === "notEqual" ||
            type === "startsWith" ||
            type === "endsWith"
        ) {
            return { kind: "text", colId, operator: type, value: String(value) };
        }
        throw new UnsupportedGridFilterError(
            colId,
            `Unsupported text filter "${type}" on column "${colId}".`,
        );
    }
    if (filterType === "number") {
        const value = toNumber(raw["filter"]);
        if (value === undefined) {
            return undefined;
        }
        if (
            type === "equals" ||
            type === "notEqual" ||
            type === "lessThan" ||
            type === "lessThanOrEqual" ||
            type === "greaterThan" ||
            type === "greaterThanOrEqual"
        ) {
            return { kind: "number", colId, operator: type, value };
        }
        if (type === "inRange") {
            const valueTo = toNumber(raw["filterTo"]);
            if (valueTo === undefined) {
                return undefined;
            }
            return {
                kind: "number",
                colId,
                operator: "inRange",
                value,
                valueTo,
            };
        }
        throw new UnsupportedGridFilterError(
            colId,
            `Unsupported number filter "${type}" on column "${colId}".`,
        );
    }
    if (filterType === "date") {
        const value = raw["filter"];
        if (typeof value !== "string" || value.length === 0) {
            return undefined;
        }
        if (
            type === "equals" ||
            type === "notEqual" ||
            type === "lessThan" ||
            type === "greaterThan"
        ) {
            return { kind: "date", colId, operator: type, value };
        }
        if (type === "inRange") {
            const valueTo = raw["filterTo"];
            if (typeof valueTo !== "string" || valueTo.length === 0) {
                return undefined;
            }
            return {
                kind: "date",
                colId,
                operator: "inRange",
                value,
                valueTo,
            };
        }
        throw new UnsupportedGridFilterError(
            colId,
            `Unsupported date filter "${type}" on column "${colId}".`,
        );
    }
    throw new UnsupportedGridFilterError(
        colId,
        `Unsupported filter type "${filterType}" on column "${colId}".`,
    );
}

/**
 * Translates AG Grid's filter model into a typed, serializable server filter
 * contract. Unsupported filter shapes fail loudly instead of being silently
 * applied to the current page.
 */
export function translateAgGridFilterModel(
    filterModel: Readonly<Record<string, unknown>> | null | undefined,
): readonly GridFilter[] {
    if (!filterModel) {
        return [];
    }
    const filters: GridFilter[] = [];
    for (const [colId, raw] of Object.entries(filterModel)) {
        const filter = translateOne(colId, raw);
        if (filter) {
            filters.push(filter);
        }
    }
    return filters;
}
