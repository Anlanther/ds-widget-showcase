import { HttpError } from "../http/http.mjs";
import {
    isFiniteNumber,
    isNonEmptyString,
    isRecord,
} from "./normalizer-primitives.mjs";

const ICON_TONES = new Set([
    "neutral",
    "primary",
    "success",
    "warning",
    "danger",
    "info",
    "outline",
]);

const WIDGET_FRAME_KEYS = new Set(["hideHeader", "transparentBackground"]);

function isWidgetFrameConfig(value) {
    return (
        isRecord(value) &&
        Object.entries(value).every(
            ([key, flag]) =>
                WIDGET_FRAME_KEYS.has(key) && typeof flag === "boolean",
        )
    );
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
        (value["frame"] === undefined || isWidgetFrameConfig(value["frame"])) &&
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
