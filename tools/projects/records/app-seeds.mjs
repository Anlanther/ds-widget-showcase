import fs from "node:fs";
import path from "node:path";
import {
    isNonEmptyString,
    isRecord,
} from "../../shared/validation/validation.mjs";
import {
    DEFAULT_WORKSPACE_ROOT,
    isKebabCase,
    parseJson,
} from "../support/workspace.mjs";
import {
    canonicalAppCategoryLabel,
    readAppCategoryRegistry,
} from "./app-categories.mjs";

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

function validateWorkspace(workspace, index) {
    const prefix = `workspaces[${index}]`;
    if (!isRecord(workspace)) return [`${prefix} must be an object.`];
    const errors = [];
    if (!isNonEmptyString(workspace.key)) {
        errors.push(`${prefix}.key must be a non-empty string.`);
    }
    if (!isNonEmptyString(workspace.label)) {
        errors.push(`${prefix}.label must be a non-empty string.`);
    }
    if (!isNonEmptyString(workspace.icon)) {
        errors.push(`${prefix}.icon must be a non-empty string.`);
    }
    if (typeof workspace.description !== "string") {
        errors.push(`${prefix}.description must be a string.`);
    }
    if (workspace.badge !== undefined && typeof workspace.badge !== "string") {
        errors.push(`${prefix}.badge must be a string.`);
    }
    if (
        workspace.badgeVariant !== undefined &&
        !ICON_TONES.has(workspace.badgeVariant)
    ) {
        errors.push(`${prefix}.badgeVariant is invalid.`);
    }
    if (
        workspace.layoutMode !== undefined &&
        !WORKSPACE_LAYOUT_MODES.has(workspace.layoutMode)
    ) {
        errors.push(`${prefix}.layoutMode is invalid.`);
    }
    const widgetTypes = workspace.widgetTypes;
    if (!Array.isArray(widgetTypes) || !widgetTypes.every(isNonEmptyString)) {
        errors.push(`${prefix}.widgetTypes must be an array of strings.`);
    } else if (new Set(widgetTypes).size !== widgetTypes.length) {
        errors.push(`${prefix}.widgetTypes must not contain duplicates.`);
    }
    return errors;
}

export function validateConfiguredAppSeed(app, folderName, registry) {
    if (!isRecord(app)) return ["App seed must be a JSON object."];
    const errors = [];
    if (
        !isNonEmptyString(app.slug) ||
        !isKebabCase(app.slug) ||
        app.slug !== folderName
    ) {
        errors.push(
            "slug must be kebab-case and match the configuration folder name.",
        );
    }
    if (!isNonEmptyString(app.ownerProjectId)) {
        errors.push("ownerProjectId must be a non-empty string.");
    }
    if (!isNonEmptyString(app.name))
        errors.push("name must be a non-empty string.");
    if (typeof app.description !== "string")
        errors.push("description must be a string.");
    if (!isNonEmptyString(app.category)) {
        errors.push("category must be a non-empty string.");
    } else if (!canonicalAppCategoryLabel(registry, app.category)) {
        errors.push(
            `category "${app.category.trim()}" must be a canonical category from configuration/app-categories.json.`,
        );
    }
    if (!Array.isArray(app.tags) || !app.tags.every(isNonEmptyString)) {
        errors.push("tags must be an array of non-empty strings.");
    }
    if (!isNonEmptyString(app.icon))
        errors.push("icon must be a non-empty string.");
    if (!ICON_TONES.has(app.iconTone)) errors.push("iconTone is invalid.");
    const workspaces = app.workspaces;
    if (!Array.isArray(workspaces) || workspaces.length === 0) {
        errors.push("workspaces must be a non-empty array.");
    } else {
        const keys = new Set();
        workspaces.forEach((workspace, index) => {
            errors.push(...validateWorkspace(workspace, index));
            if (isRecord(workspace) && isNonEmptyString(workspace.key)) {
                const key = workspace.key.trim();
                if (keys.has(key))
                    errors.push(`Duplicate workspace key "${key}".`);
                keys.add(key);
            }
        });
    }
    return errors;
}

function normalizeSeed(app, registry) {
    return {
        id: app.slug.trim(),
        slug: app.slug.trim(),
        ownerProjectId: app.ownerProjectId.trim(),
        name: app.name.trim(),
        description: String(app.description).trim(),
        category: canonicalAppCategoryLabel(registry, app.category),
        tags: app.tags.map((tag) => tag.trim()),
        icon: app.icon.trim(),
        iconTone: app.iconTone,
        workspaces: app.workspaces.map((workspace) => {
            const normalized = {
                key: workspace.key.trim(),
                label: workspace.label.trim(),
                icon: workspace.icon.trim(),
                description: String(workspace.description).trim(),
                layoutMode: workspace.layoutMode ?? "fit",
                widgetTypes: workspace.widgetTypes.map((type) => type.trim()),
            };
            if (typeof workspace.badge === "string" && workspace.badge.trim()) {
                normalized.badge = workspace.badge.trim();
                normalized.badgeVariant = workspace.badgeVariant ?? "neutral";
            }
            return normalized;
        }),
    };
}

export function loadConfiguredAppSeeds(workspaceRoot = DEFAULT_WORKSPACE_ROOT) {
    const appsRoot = path.join(workspaceRoot, "configuration", "apps");
    const errors = [];
    const apps = [];
    const { registry, errors: categoryErrors } =
        readAppCategoryRegistry(workspaceRoot);
    errors.push(...categoryErrors);
    if (!fs.existsSync(appsRoot)) return { apps, errors };
    const entries = fs
        .readdirSync(appsRoot, { withFileTypes: true })
        .filter((entry) => entry.isDirectory())
        .sort((a, b) => a.name.localeCompare(b.name));
    for (const entry of entries) {
        const appFile = path.join(appsRoot, entry.name, "app.json");
        if (!fs.existsSync(appFile)) continue;
        const label = `configuration/apps/${entry.name}/app.json`;
        const parsed = parseJson(fs.readFileSync(appFile, "utf8"), label);
        errors.push(...parsed.errors);
        if (parsed.value === undefined) continue;
        const seedErrors = validateConfiguredAppSeed(
            parsed.value,
            entry.name,
            registry,
        );
        errors.push(...seedErrors.map((error) => `${label}: ${error}`));
        if (seedErrors.length === 0)
            apps.push(normalizeSeed(parsed.value, registry));
    }
    return { apps, errors };
}
