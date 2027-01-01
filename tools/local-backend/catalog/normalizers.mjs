import { canonicalAppCategoryLabel } from "../../projects/records/app-categories.mjs";
import { isNonEmptyString, isRecord } from "../../shared/validation/validation.mjs";
import {
    canonicalizeStoredAppCategory,
    getAppCategoryRegistry,
    isIconTone,
    isWorkspaceLayoutMode,
} from "./values.mjs";
import { HttpError } from "../http/http.mjs";

function normalizeTags(value) {
    if (!Array.isArray(value) || !value.every(isNonEmptyString)) {
        throw new HttpError(400, "App tags must be an array of strings.");
    }
    const seen = new Set();
    const tags = [];
    for (const item of value) {
        const tag = item.trim();
        const key = tag.toLowerCase();
        if (!seen.has(key)) {
            seen.add(key);
            tags.push(tag);
        }
    }
    return tags;
}

export function normalizeAppInput(value) {
    if (!isRecord(value)) {
        throw new HttpError(400, "App payload must be an object.");
    }
    const name = value["name"];
    const description = value["description"];
    const category = value["category"];
    const tags = value["tags"];
    const icon = value["icon"];
    const iconTone = value["iconTone"];
    if (
        !isNonEmptyString(name) ||
        typeof description !== "string" ||
        !isNonEmptyString(icon) ||
        !isIconTone(iconTone)
    ) {
        throw new HttpError(400, "App metadata is invalid.");
    }
    if (!isNonEmptyString(category)) {
        throw new HttpError(400, "App category is required.");
    }
    const canonicalCategory = canonicalAppCategoryLabel(
        getAppCategoryRegistry(),
        category,
    );
    if (!canonicalCategory) {
        throw new HttpError(400, "App category is invalid.");
    }
    return {
        name: name.trim(),
        description: description.trim(),
        category: canonicalCategory,
        tags: normalizeTags(tags),
        icon: icon.trim(),
        iconTone,
    };
}

export function normalizeWorkspaceInput(value) {
    if (!isRecord(value)) {
        throw new HttpError(400, "Workspace payload must be an object.");
    }
    const label = value["label"];
    const icon = value["icon"];
    const description = value["description"];
    const badge = value["badge"];
    const badgeVariant = value["badgeVariant"];
    const layoutMode = value["layoutMode"];
    if (
        !isNonEmptyString(label) ||
        !isNonEmptyString(icon) ||
        typeof description !== "string" ||
        (badge !== undefined && typeof badge !== "string") ||
        (badgeVariant !== undefined && !isIconTone(badgeVariant)) ||
        (layoutMode !== undefined && !isWorkspaceLayoutMode(layoutMode))
    ) {
        throw new HttpError(400, "Workspace metadata is invalid.");
    }
    const normalized = {
        label: label.trim(),
        icon: icon.trim(),
        description: description.trim(),
        layoutMode: layoutMode ?? "fit",
    };
    const trimmedBadge = typeof badge === "string" ? badge.trim() : "";
    if (trimmedBadge) {
        normalized.badge = trimmedBadge;
        normalized.badgeVariant = badgeVariant ?? "neutral";
    }
    return normalized;
}

function normalizeWidgetTypes(value) {
    if (value === undefined) {
        return [];
    }
    if (!Array.isArray(value) || !value.every(isNonEmptyString)) {
        return undefined;
    }
    return [...new Set(value.map((item) => item.trim()))];
}

export function normalizeStoredWorkspace(value) {
    if (!isRecord(value)) {
        return undefined;
    }
    const layoutMode = value["layoutMode"];
    if (
        !isNonEmptyString(value["key"]) ||
        !isNonEmptyString(value["label"]) ||
        !isNonEmptyString(value["icon"]) ||
        typeof value["description"] !== "string" ||
        (value["badge"] !== undefined && typeof value["badge"] !== "string") ||
        (value["badgeVariant"] !== undefined &&
            !isIconTone(value["badgeVariant"])) ||
        (layoutMode !== undefined && !isWorkspaceLayoutMode(layoutMode)) ||
        !isNonEmptyString(value["createdAt"]) ||
        !isNonEmptyString(value["updatedAt"])
    ) {
        return undefined;
    }
    const widgetTypes = normalizeWidgetTypes(value["widgetTypes"]);
    if (!widgetTypes) {
        return undefined;
    }
    const workspace = {
        key: value["key"].trim(),
        label: value["label"].trim(),
        icon: value["icon"].trim(),
        description: value["description"].trim(),
        layoutMode: layoutMode ?? "fit",
        widgetTypes,
        createdAt: value["createdAt"],
        updatedAt: value["updatedAt"],
    };
    const badge =
        typeof value["badge"] === "string" ? value["badge"].trim() : "";
    if (badge) {
        workspace.badge = badge;
        workspace.badgeVariant = value["badgeVariant"] ?? "neutral";
    }
    return workspace;
}

export function normalizeStoredApp(value) {
    if (!isRecord(value)) {
        return undefined;
    }
    if (
        !isNonEmptyString(value["id"]) ||
        !isNonEmptyString(value["slug"]) ||
        !isNonEmptyString(value["name"]) ||
        typeof value["description"] !== "string" ||
        !Array.isArray(value["tags"]) ||
        !value["tags"].every(isNonEmptyString) ||
        !isNonEmptyString(value["icon"]) ||
        !isIconTone(value["iconTone"]) ||
        !Array.isArray(value["workspaces"]) ||
        !isNonEmptyString(value["createdAt"]) ||
        !isNonEmptyString(value["updatedAt"])
    ) {
        return undefined;
    }
    const workspaces = [];
    for (const rawWorkspace of value["workspaces"]) {
        const workspace = normalizeStoredWorkspace(rawWorkspace);
        if (!workspace) {
            return undefined;
        }
        workspaces.push(workspace);
    }
    return {
        id: value["id"].trim(),
        slug: value["slug"].trim(),
        name: value["name"].trim(),
        description: value["description"].trim(),
        category: canonicalizeStoredAppCategory(value["category"]),
        tags: value["tags"].map((tag) => tag.trim()),
        icon: value["icon"].trim(),
        iconTone: value["iconTone"],
        workspaces,
        createdAt: value["createdAt"],
        updatedAt: value["updatedAt"],
    };
}
