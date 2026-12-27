function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Parses persisted widget type collapse preferences into a map of collapsed
 * widget type IDs. Invalid entries are ignored so corrupted data falls back to
 * expanded widgets.
 */
export function parseWidgetCollapse(
    value: unknown,
): ReadonlyMap<string, boolean> {
    const result = new Map<string, boolean>();
    if (!isRecord(value)) {
        return result;
    }
    for (const [widgetType, collapsed] of Object.entries(value)) {
        if (widgetType.trim().length === 0 || typeof collapsed !== "boolean") {
            continue;
        }
        if (collapsed) {
            result.set(widgetType, true);
        }
    }
    return result;
}

export function serializeWidgetCollapse(
    collapsed: ReadonlyMap<string, boolean>,
): Record<string, boolean> {
    const result: Record<string, boolean> = {};
    for (const [widgetType, value] of collapsed) {
        if (value) {
            result[widgetType] = true;
        }
    }
    return result;
}
