import { HttpError } from "../http/http.mjs";
import { isNonEmptyString, isRecord } from "./normalizer-primitives.mjs";

const APP_CHANNEL_COLORS = new Set(["red", "amber", "green", "blue", "violet"]);

function normalizeAppChannelSelection(value) {
    if (!isRecord(value)) {
        throw new HttpError(400, "App channel selection must be an object.");
    }
    if (value["kind"] === "private") {
        return { kind: "private" };
    }
    if (
        value["kind"] === "shared" &&
        typeof value["color"] === "string" &&
        APP_CHANNEL_COLORS.has(value["color"])
    ) {
        return { kind: "shared", color: value["color"] };
    }
    throw new HttpError(400, "App channel selection is invalid.");
}

export function normalizeAppChannels(value) {
    if (!isRecord(value)) {
        throw new HttpError(400, "App channels payload must be an object.");
    }
    const result = {};
    for (const [appId, selection] of Object.entries(value)) {
        if (!isNonEmptyString(appId)) {
            throw new HttpError(400, "App IDs must be non-empty strings.");
        }
        result[appId] = normalizeAppChannelSelection(selection);
    }
    return result;
}

export function normalizeUserApps(value) {
    if (!isRecord(value)) {
        throw new HttpError(400, "User apps payload must be an object.");
    }
    const favouriteAppIds = value["favouriteAppIds"];
    if (
        !Array.isArray(favouriteAppIds) ||
        !favouriteAppIds.every(isNonEmptyString)
    ) {
        throw new HttpError(
            400,
            "Favourite app IDs must be an array of non-empty strings.",
        );
    }
    return {
        favouriteAppIds: [...new Set(favouriteAppIds)],
    };
}
