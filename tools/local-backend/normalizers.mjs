import { HttpError } from "./http.mjs";

const COLOR_SCHEMES = new Set(["light", "dark"]);
const DENSITIES = new Set(["sm", "md", "lg"]);
const ICON_TONES = new Set([
    "neutral",
    "primary",
    "success",
    "warning",
    "danger",
    "info",
    "outline",
]);
const APP_CHANNEL_COLORS = new Set(["red", "amber", "green", "blue", "violet"]);

function isRecord(value) {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value) {
    return typeof value === "string" && value.trim().length > 0;
}

function isFiniteNumber(value) {
    return typeof value === "number" && Number.isFinite(value);
}

export function normalizePreferences(value) {
    if (!isRecord(value)) {
        throw new HttpError(400, "Preferences payload must be an object.");
    }
    const preferences = {};
    const theme = value["theme"];
    if (isNonEmptyString(theme)) {
        preferences.theme = theme;
    }
    const colorScheme = value["colorScheme"];
    if (typeof colorScheme === "string" && COLOR_SCHEMES.has(colorScheme)) {
        preferences.colorScheme = colorScheme;
    }
    const density = value["density"];
    if (typeof density === "string" && DENSITIES.has(density)) {
        preferences.density = density;
    }
    return preferences;
}

function isWorkspaceWidget(value) {
    if (!isRecord(value)) {
        return false;
    }
    const metadata = value["metadata"];
    const layout = value["layout"];
    return (
        isNonEmptyString(value["type"]) &&
        isNonEmptyString(value["icon"]) &&
        isNonEmptyString(value["iconTone"]) &&
        (value["badge"] === undefined || typeof value["badge"] === "string") &&
        (value["badgeVariant"] === undefined ||
            typeof value["badgeVariant"] === "string") &&
        isRecord(metadata) &&
        isNonEmptyString(metadata["uuid"]) &&
        isNonEmptyString(metadata["name"]) &&
        typeof metadata["description"] === "string" &&
        Array.isArray(metadata["tags"]) &&
        metadata["tags"].every(isNonEmptyString) &&
        isRecord(layout) &&
        isFiniteNumber(layout["x"]) &&
        isFiniteNumber(layout["y"]) &&
        isFiniteNumber(layout["cols"]) &&
        isFiniteNumber(layout["rows"])
    );
}

export function normalizeWorkspaceWidgets(value) {
    if (!isRecord(value)) {
        throw new HttpError(
            400,
            "Workspace widgets payload must be an object.",
        );
    }
    const result = {};
    for (const [workspaceId, widgets] of Object.entries(value)) {
        if (!isNonEmptyString(workspaceId)) {
            throw new HttpError(
                400,
                "Workspace IDs must be non-empty strings.",
            );
        }
        if (!Array.isArray(widgets) || !widgets.every(isWorkspaceWidget)) {
            throw new HttpError(
                400,
                `Workspace "${workspaceId}" contains invalid widget data.`,
            );
        }
        result[workspaceId] = widgets;
    }
    return result;
}

function normalizeWorkspaceMetadata(value) {
    if (!isRecord(value)) {
        throw new HttpError(400, "Workspace metadata must be an object.");
    }
    const label = value["label"];
    const icon = value["icon"];
    const description = value["description"];
    const badge = value["badge"];
    const badgeVariant = value["badgeVariant"];
    if (
        !isNonEmptyString(label) ||
        !isNonEmptyString(icon) ||
        typeof description !== "string" ||
        (badge !== undefined && typeof badge !== "string") ||
        (badgeVariant !== undefined &&
            (typeof badgeVariant !== "string" || !ICON_TONES.has(badgeVariant)))
    ) {
        throw new HttpError(400, "Workspace metadata is invalid.");
    }
    const normalized = {
        label: label.trim(),
        icon: icon.trim(),
        description: description.trim(),
    };
    const trimmedBadge = typeof badge === "string" ? badge.trim() : "";
    if (trimmedBadge) {
        normalized.badge = trimmedBadge;
        normalized.badgeVariant = badgeVariant ?? "neutral";
    }
    return normalized;
}

export function normalizeWorkspaceMetadataMap(value) {
    if (!isRecord(value)) {
        throw new HttpError(
            400,
            "Workspace metadata payload must be an object.",
        );
    }
    const result = {};
    for (const [workspaceId, metadata] of Object.entries(value)) {
        if (!isNonEmptyString(workspaceId)) {
            throw new HttpError(
                400,
                "Workspace IDs must be non-empty strings.",
            );
        }
        result[workspaceId] = normalizeWorkspaceMetadata(metadata);
    }
    return result;
}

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

function isCreatedApp(value) {
    if (!isRecord(value)) {
        return false;
    }
    return (
        isNonEmptyString(value["id"]) &&
        isNonEmptyString(value["name"]) &&
        typeof value["description"] === "string" &&
        isNonEmptyString(value["category"]) &&
        Array.isArray(value["tags"]) &&
        value["tags"].every(isNonEmptyString) &&
        isNonEmptyString(value["icon"]) &&
        typeof value["iconTone"] === "string" &&
        ICON_TONES.has(value["iconTone"]) &&
        isNonEmptyString(value["createdAt"])
    );
}

export function normalizeUserApps(value) {
    if (!isRecord(value)) {
        throw new HttpError(400, "User apps payload must be an object.");
    }
    const favouriteAppIds = value["favouriteAppIds"];
    const createdApps = value["createdApps"];
    if (
        !Array.isArray(favouriteAppIds) ||
        !favouriteAppIds.every(isNonEmptyString)
    ) {
        throw new HttpError(
            400,
            "Favourite app IDs must be an array of non-empty strings.",
        );
    }
    if (!Array.isArray(createdApps) || !createdApps.every(isCreatedApp)) {
        throw new HttpError(400, "Created apps contain invalid data.");
    }
    return {
        favouriteAppIds: [...new Set(favouriteAppIds)],
        createdApps,
    };
}
