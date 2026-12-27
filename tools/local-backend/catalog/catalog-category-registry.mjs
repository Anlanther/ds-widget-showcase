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
