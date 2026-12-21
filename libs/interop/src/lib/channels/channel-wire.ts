import { isAppChannelSelection } from "./channel.model";
import type { AppChannelSelection } from "./channel.model";

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
    return typeof value === "string" && value.trim().length > 0;
}

export function parseAppChannelMap(
    value: unknown,
): ReadonlyMap<string, AppChannelSelection> {
    const result = new Map<string, AppChannelSelection>();
    if (!isRecord(value)) {
        return result;
    }
    for (const [appId, selection] of Object.entries(value)) {
        if (!isNonEmptyString(appId) || !isAppChannelSelection(selection)) {
            continue;
        }
        result.set(appId, selection);
    }
    return result;
}

export function serializeAppChannelMap(
    channels: ReadonlyMap<string, AppChannelSelection>,
): Record<string, AppChannelSelection> {
    const serialized: Record<string, AppChannelSelection> = {};
    for (const [appId, selection] of channels) {
        serialized[appId] = selection;
    }
    return serialized;
}
