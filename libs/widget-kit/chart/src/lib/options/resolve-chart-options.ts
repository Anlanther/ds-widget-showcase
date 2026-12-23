import type Highcharts from "highcharts/esm/highcharts";

type PlainObject = Record<string, unknown>;

function isPlainObject(value: unknown): value is PlainObject {
    return (
        typeof value === "object" &&
        value !== null &&
        !Array.isArray(value) &&
        Object.getPrototypeOf(value) === Object.prototype
    );
}

function mergePlainObject(
    base: PlainObject,
    override: PlainObject,
): PlainObject {
    const result: PlainObject = { ...base };
    for (const [key, value] of Object.entries(override)) {
        if (value === undefined) {
            continue;
        }
        const current = result[key];
        switch (key) {
            case "responsive": {
                const merged = mergeResponsiveOptions(current, value);
                if (merged !== undefined) {
                    result[key] = merged;
                }
                break;
            }
            case "xAxis":
            case "yAxis": {
                result[key] = mergeAxisOptions(current, value);
                break;
            }
            default: {
                result[key] =
                    isPlainObject(current) && isPlainObject(value)
                        ? mergePlainObject(current, value)
                        : value;
                break;
            }
        }
    }
    return result;
}

function mergeResponsiveOptions(base: unknown, override: unknown): unknown {
    if (!isPlainObject(base) || !isPlainObject(override)) {
        return override ?? base;
    }
    const merged = mergePlainObject(base, override);
    const baseRules = Array.isArray(base["rules"]) ? base["rules"] : [];
    const overrideRules = Array.isArray(override["rules"])
        ? override["rules"]
        : [];
    if (baseRules.length === 0 && overrideRules.length === 0) {
        return merged;
    }
    return {
        ...merged,
        rules: [...baseRules, ...overrideRules],
    };
}

function mergeAxisOptions(base: unknown, override: unknown): unknown {
    if (override === undefined) {
        return base;
    }
    if (Array.isArray(override)) {
        return override.map((axis) => mergeSingleAxis(base, axis));
    }
    return mergeSingleAxis(base, override);
}

function mergeSingleAxis(base: unknown, axis: unknown): unknown {
    if (isPlainObject(base) && isPlainObject(axis)) {
        return mergePlainObject(base, axis);
    }
    return axis ?? base;
}

/**
 * Applies the shared design-system chart theme and common rules beneath a
 * widget's Highcharts options.
 * Widget options win for scalar values, object values merge, arrays such as
 * `series` and `colors` replace theme values, and responsive rules concatenate
 * so common rules run before widget-specific rules.
 */
export function resolveChartOptions(
    options: Highcharts.Options,
    theme: Highcharts.Options,
): Highcharts.Options {
    return mergePlainObject(
        theme as PlainObject,
        options as PlainObject,
    ) as Highcharts.Options;
}
