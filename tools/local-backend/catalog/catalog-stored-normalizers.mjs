import { isNonEmptyString, isRecord } from "../../shared/validation/validation.mjs";
import { canonicalizeStoredAppCategory } from "./catalog-category-registry.mjs";
import { isIconTone, isWorkspaceLayoutMode } from "./catalog-values.mjs";

const APP_ORIGINS = new Set(["builtin", "managed"]);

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
        typeof value["origin"] !== "string" ||
        !APP_ORIGINS.has(value["origin"]) ||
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
        origin: value["origin"],
        workspaces,
        createdAt: value["createdAt"],
        updatedAt: value["updatedAt"],
    };
}
