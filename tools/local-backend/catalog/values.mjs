import {
    canonicalAppCategoryLabel,
    defaultAppCategoryLabel,
    readAppCategoryRegistry,
} from "../../projects/records/app-categories.mjs";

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

const ICON_TONES = new Set([
    "neutral",
    "primary",
    "success",
    "warning",
    "danger",
    "info",
    "outline",
]);
const WORKSPACE_LAYOUT_MODES = new Set(["fit", "scroll"]);

export function isIconTone(value) {
    return typeof value === "string" && ICON_TONES.has(value);
}

export function isWorkspaceLayoutMode(value) {
    return typeof value === "string" && WORKSPACE_LAYOUT_MODES.has(value);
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
