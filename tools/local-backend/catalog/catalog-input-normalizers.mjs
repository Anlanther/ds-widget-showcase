import { canonicalAppCategoryLabel } from "../../projects/records/app-categories.mjs";
import { isNonEmptyString, isRecord } from "../../shared/validation/validation.mjs";
import { getAppCategoryRegistry } from "./catalog-category-registry.mjs";
import { isIconTone, isWorkspaceLayoutMode } from "./catalog-values.mjs";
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
