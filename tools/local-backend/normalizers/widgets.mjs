import { HttpError } from "../http/http.mjs";
import { isNonEmptyString, isRecord } from "../../shared/validation/validation.mjs";

const MAX_WIDGET_STATE_ENTRY_BYTES = 200_000;
const MAX_WIDGET_STATE_TOTAL_BYTES = 2_000_000;

export function normalizeWidgetState(value) {
    if (!isRecord(value)) {
        throw new HttpError(400, "Widget state payload must be an object.");
    }
    const result = {};
    let totalBytes = 0;
    for (const [key, snapshot] of Object.entries(value)) {
        if (!isNonEmptyString(key) || key.length > 512) {
            throw new HttpError(
                400,
                "Widget state keys must be non-empty strings up to 512 characters.",
            );
        }
        if (!isRecord(snapshot)) {
            throw new HttpError(400, "Widget state snapshots must be objects.");
        }
        const schemaVersion = snapshot["schemaVersion"];
        const state = snapshot["state"];
        if (
            typeof schemaVersion !== "number" ||
            !Number.isFinite(schemaVersion) ||
            !isRecord(state)
        ) {
            throw new HttpError(400, "Widget state snapshot is invalid.");
        }
        const entry = { schemaVersion, state };
        const bytes = Buffer.byteLength(JSON.stringify(entry), "utf8");
        if (bytes > MAX_WIDGET_STATE_ENTRY_BYTES) {
            throw new HttpError(413, "A widget state snapshot is too large.");
        }
        totalBytes += bytes;
        if (totalBytes > MAX_WIDGET_STATE_TOTAL_BYTES) {
            throw new HttpError(413, "Widget state payload is too large.");
        }
        result[key] = entry;
    }
    return result;
}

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
