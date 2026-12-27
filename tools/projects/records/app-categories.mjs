import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
    isNonEmptyString,
    isPositiveInteger,
    isRecord,
} from "../../shared/validation/validation.mjs";

export const APP_CATEGORY_REGISTRY_PATH = "configuration/app-categories.json";
export const APP_CATEGORY_SCHEMA_VERSION = 1;

const DEFAULT_WORKSPACE_ROOT = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    "../../..",
);
const KEBAB_CASE = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export function normalizeAppCategoryKey(value) {
    return typeof value === "string" ? value.trim().toLowerCase() : "";
}

export function resolveAppCategory(registry, value) {
    const key = normalizeAppCategoryKey(value);
    if (!key || !registry) {
        return undefined;
    }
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
    if (!isPositiveInteger(value["schemaVersion"])) {
        errors.push("schemaVersion must be a positive integer.");
    } else if (value["schemaVersion"] !== APP_CATEGORY_SCHEMA_VERSION) {
        errors.push(`schemaVersion must be ${APP_CATEGORY_SCHEMA_VERSION}.`);
    }
    const categories = value["categories"];
    const labels = new Set();
    const ids = new Set();
    const validCategories = [];
    if (!Array.isArray(categories) || categories.length === 0) {
        errors.push("categories must be a non-empty array.");
    } else {
        categories.forEach((category, index) => {
            const prefix = `categories[${index}]`;
            if (!isRecord(category)) {
                errors.push(`${prefix} must be an object.`);
                return;
            }
            const id = category["id"];
            const label = category["label"];
            const accentTone = category["accentTone"];
            let valid = true;
            if (!isNonEmptyString(id) || !KEBAB_CASE.test(id.trim())) {
                errors.push(`${prefix}.id must be a kebab-case identifier.`);
                valid = false;
            } else if (ids.has(id.trim())) {
                errors.push(`Duplicate category id "${id.trim()}".`);
                valid = false;
            } else {
                ids.add(id.trim());
            }
            if (!isNonEmptyString(label)) {
                errors.push(`${prefix}.label must be a non-empty string.`);
                valid = false;
            } else {
                const key = normalizeAppCategoryKey(label);
                if (labels.has(key)) {
                    errors.push(`Duplicate category label "${label.trim()}".`);
                    valid = false;
                } else {
                    labels.add(key);
                }
            }
            if (
                !isNonEmptyString(accentTone) ||
                !KEBAB_CASE.test(accentTone.trim())
            ) {
                errors.push(
                    `${prefix}.accentTone must be a kebab-case accent palette key.`,
                );
                valid = false;
            }
            if (valid) {
                validCategories.push({
                    id: id.trim(),
                    label: label.trim(),
                    accentTone: accentTone.trim(),
                });
            }
        });
    }
    const defaultCategory = value["defaultCategory"];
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
    if (errors.length > 0) {
        return { registry: undefined, errors };
    }
    const canonicalDefault =
        validCategories.find(
            (category) =>
                normalizeAppCategoryKey(category.label) ===
                normalizeAppCategoryKey(defaultCategory),
        )?.label ?? defaultCategory.trim();
    return {
        registry: {
            schemaVersion: value["schemaVersion"],
            defaultCategory: canonicalDefault,
            categories: validCategories,
        },
        errors: [],
    };
}

export function readAppCategoryRegistry(
    workspaceRoot = DEFAULT_WORKSPACE_ROOT,
) {
    const registryPath = path.join(workspaceRoot, APP_CATEGORY_REGISTRY_PATH);
    if (!fs.existsSync(registryPath)) {
        return {
            registry: undefined,
            errors: [`${APP_CATEGORY_REGISTRY_PATH} is missing.`],
        };
    }
    let source;
    try {
        source = JSON.parse(fs.readFileSync(registryPath, "utf8"));
    } catch (error) {
        return {
            registry: undefined,
            errors: [
                `${APP_CATEGORY_REGISTRY_PATH} is not valid JSON: ${error instanceof Error ? error.message : String(error)}`,
            ],
        };
    }
    return validateAppCategoryRegistry(source);
}
