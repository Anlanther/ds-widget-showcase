import {
    canonicalAppCategoryLabel,
    defaultAppCategoryLabel,
    readAppCategoryRegistry,
} from "../projects/app-categories.mjs";
import { HttpError } from "./http.mjs";

const ICON_TONES = new Set([
    "neutral",
    "primary",
    "success",
    "warning",
    "danger",
    "info",
    "outline",
]);
const APP_ORIGINS = new Set(["builtin", "managed"]);
const WORKSPACE_LAYOUT_MODES = new Set(["fit", "scroll"]);
const { registry: APP_CATEGORY_REGISTRY, errors: categoryRegistryErrors } =
    readAppCategoryRegistry();
if (categoryRegistryErrors.length > 0) {
    throw new Error(
        `configuration/app-categories.json is invalid:\n- ${categoryRegistryErrors.join("\n- ")}`,
    );
}

export function getAppCategoryRegistry() {
    return APP_CATEGORY_REGISTRY;
}

export function canonicalizeStoredAppCategory(value) {
    return (
        canonicalAppCategoryLabel(APP_CATEGORY_REGISTRY, value) ??
        defaultAppCategoryLabel(APP_CATEGORY_REGISTRY)
    );
}

export function isRecord(value) {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function isNonEmptyString(value) {
    return typeof value === "string" && value.trim().length > 0;
}

export function isIconTone(value) {
    return typeof value === "string" && ICON_TONES.has(value);
}

export function toKebabCase(value) {
    return value
        .normalize("NFKD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
        .replace(/[^a-zA-Z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .toLowerCase();
}

export function appWorkspaceId(appId, workspaceKey) {
    return `app:${appId}:${workspaceKey}`;
}

export function uniqueSlug(base, existingSlugs) {
    const normalized = toKebabCase(base) || "app";
    if (!existingSlugs.has(normalized)) {
        return normalized;
    }
    let suffix = 2;
    while (existingSlugs.has(`${normalized}-${suffix}`)) {
        suffix += 1;
    }
    return `${normalized}-${suffix}`;
}

export function uniqueWorkspaceKey(base, existingKeys) {
    const normalized = toKebabCase(base) || "workspace";
    if (!existingKeys.has(normalized)) {
        return normalized;
    }
    let suffix = 2;
    while (existingKeys.has(`${normalized}-${suffix}`)) {
        suffix += 1;
    }
    return `${normalized}-${suffix}`;
}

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
        APP_CATEGORY_REGISTRY,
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
        (layoutMode !== undefined && !WORKSPACE_LAYOUT_MODES.has(layoutMode))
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
        (layoutMode !== undefined && !WORKSPACE_LAYOUT_MODES.has(layoutMode)) ||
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

export function createDefaultWorkspace(name, icon, description, timestamp) {
    return {
        key: "workspace",
        label: name,
        icon,
        description,
        layoutMode: "fit",
        widgetTypes: [],
        createdAt: timestamp,
        updatedAt: timestamp,
    };
}
