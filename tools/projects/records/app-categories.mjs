import {
    isNonEmptyString,
    isPositiveInteger,
    isRecord,
} from "../../shared/validation/validation.mjs";
import {
    DEFAULT_WORKSPACE_ROOT,
    isKebabCase,
    readJsonFile,
} from "../support/workspace.mjs";

export const APP_CATEGORY_REGISTRY_PATH = "configuration/app-categories.json";
export const APP_CATEGORY_SCHEMA_VERSION = 1;

export function normalizeAppCategoryKey(value) {
    return typeof value === "string" ? value.trim().toLowerCase() : "";
}

export function resolveAppCategory(registry, value) {
    const key = normalizeAppCategoryKey(value);
    if (!key || !registry) return undefined;
    return registry.categories.find(
        (category) => normalizeAppCategoryKey(category.label) === key,
    );
}

export function canonicalAppCategoryLabel(registry, value) {
    return resolveAppCategory(registry, value)?.label;
}

export function defaultAppCategoryLabel(registry) {
    return registry?.defaultCategory;
}

export function validateAppCategoryRegistry(value) {
    if (!isRecord(value)) {
        return {
            registry: undefined,
            errors: ["App category registry must be a JSON object."],
        };
    }
    const errors = [];
    if (!isPositiveInteger(value.schemaVersion)) {
        errors.push("schemaVersion must be a positive integer.");
    } else if (value.schemaVersion !== APP_CATEGORY_SCHEMA_VERSION) {
        errors.push(`schemaVersion must be ${APP_CATEGORY_SCHEMA_VERSION}.`);
    }
    const categories = value.categories;
    const labels = new Set();
    const ids = new Set();
    const valid = [];
    if (!Array.isArray(categories) || categories.length === 0) {
        errors.push("categories must be a non-empty array.");
    } else {
        categories.forEach((category, index) => {
            const prefix = `categories[${index}]`;
            if (!isRecord(category)) {
                errors.push(`${prefix} must be an object.`);
                return;
            }
            const { id, label, accentTone } = category;
            let ok = true;
            if (!isNonEmptyString(id) || !isKebabCase(id.trim())) {
                errors.push(`${prefix}.id must be a kebab-case identifier.`);
                ok = false;
            } else if (ids.has(id.trim())) {
                errors.push(`Duplicate category id "${id.trim()}".`);
                ok = false;
            } else {
                ids.add(id.trim());
            }
            if (!isNonEmptyString(label)) {
                errors.push(`${prefix}.label must be a non-empty string.`);
                ok = false;
            } else {
                const key = normalizeAppCategoryKey(label);
                if (labels.has(key)) {
                    errors.push(`Duplicate category label "${label.trim()}".`);
                    ok = false;
                } else {
                    labels.add(key);
                }
            }
            if (
                !isNonEmptyString(accentTone) ||
                !isKebabCase(accentTone.trim())
            ) {
                errors.push(
                    `${prefix}.accentTone must be a kebab-case accent palette key.`,
                );
                ok = false;
            }
            if (ok) {
                valid.push({
                    id: id.trim(),
                    label: label.trim(),
                    accentTone: accentTone.trim(),
                });
            }
        });
    }
    const defaultCategory = value.defaultCategory;
    if (!isNonEmptyString(defaultCategory)) {
        errors.push("defaultCategory must be a non-empty string.");
    } else if (
        labels.size > 0 &&
        !labels.has(normalizeAppCategoryKey(defaultCategory))
    ) {
        errors.push(
            `defaultCategory "${defaultCategory.trim()}" must match a category label.`,
        );
    }
    if (errors.length > 0) return { registry: undefined, errors };
    const canonicalDefault =
        valid.find(
            (category) =>
                normalizeAppCategoryKey(category.label) ===
                normalizeAppCategoryKey(defaultCategory),
        )?.label ?? defaultCategory.trim();
    return {
        registry: {
            schemaVersion: value.schemaVersion,
            defaultCategory: canonicalDefault,
            categories: valid,
        },
        errors: [],
    };
}

export function readAppCategoryRegistry(
    workspaceRoot = DEFAULT_WORKSPACE_ROOT,
) {
    const result = readJsonFile(workspaceRoot, APP_CATEGORY_REGISTRY_PATH);
    if (result.errors.length > 0) {
        return { registry: undefined, errors: result.errors };
    }
    return validateAppCategoryRegistry(result.value);
}
