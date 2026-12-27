import { HttpError } from "../http/http.mjs";
import { isNonEmptyString, isRecord } from "./normalizer-primitives.mjs";

const MAX_COLLAPSE_ENTRIES = 500;
const MAX_WIDGET_TYPE_LENGTH = 128;

export function normalizeWidgetCollapse(value) {
    if (!isRecord(value)) {
        throw new HttpError(
            400,
            "Widget collapse payload must be an object.",
        );
    }
    const entries = Object.entries(value);
    if (entries.length > MAX_COLLAPSE_ENTRIES) {
        throw new HttpError(
            400,
            `Widget collapse payload must not exceed ${MAX_COLLAPSE_ENTRIES} entries.`,
        );
    }
    const result = {};
    for (const [widgetType, collapsed] of entries) {
        if (
            !isNonEmptyString(widgetType) ||
            widgetType.length > MAX_WIDGET_TYPE_LENGTH
        ) {
            throw new HttpError(
                400,
                `Widget collapse keys must be non-empty strings up to ${MAX_WIDGET_TYPE_LENGTH} characters.`,
            );
        }
        if (typeof collapsed !== "boolean") {
            throw new HttpError(
                400,
                `Widget collapse value for "${widgetType}" must be a boolean.`,
            );
        }
        result[widgetType] = collapsed;
    }
    return result;
}
