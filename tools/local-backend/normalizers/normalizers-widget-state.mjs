import { HttpError } from "../http/http.mjs";
import { isNonEmptyString, isRecord } from "./normalizer-primitives.mjs";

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
