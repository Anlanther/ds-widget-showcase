import fs from "node:fs";
import path from "node:path";
import { loadConfiguredAppSeeds } from "../records/app-seeds.mjs";
import { hasProject } from "../project-registry.mjs";
import { validateCompositionDefinition } from "./composition.mjs";

function compositionFiles(workspaceRoot) {
    const appsRoot = path.join(workspaceRoot, "configuration", "apps");
    if (!fs.existsSync(appsRoot)) {
        return [];
    }
    return fs
        .readdirSync(appsRoot, { withFileTypes: true })
        .filter((entry) => entry.isDirectory())
        .map((entry) => path.join(appsRoot, entry.name, "composition.json"))
        .filter((filePath) => fs.existsSync(filePath))
        .sort();
}

function workspaceMap(workspaces) {
    const map = new Map();
    for (const workspace of Array.isArray(workspaces) ? workspaces : []) {
        if (!workspace || typeof workspace.key !== "string") {
            continue;
        }
        map.set(
            workspace.key,
            Array.isArray(workspace.widgetTypes)
                ? [...new Set(workspace.widgetTypes)].sort()
                : [],
        );
    }
    return map;
}

function compareAppComposition(app, definition, folderName) {
    const errors = [];
    if (definition.workflowId !== folderName) {
        errors.push(`workflowId must be "${folderName}".`);
    }
    if (definition.appId !== app.id) {
        errors.push(`appId must match app.json id "${app.id}".`);
    }
    if (
        typeof definition.ownerProjectId === "string" &&
        definition.ownerProjectId !== app.ownerProjectId
    ) {
        errors.push(
            `ownerProjectId "${definition.ownerProjectId}" must match app.json ownerProjectId "${app.ownerProjectId}".`,
        );
    }
    const appWorkspaces = workspaceMap(app.workspaces);
    const compositionWorkspaces = workspaceMap(definition.workspaces);
    for (const [key, appWidgetTypes] of appWorkspaces.entries()) {
        if (!compositionWorkspaces.has(key)) {
            errors.push(`workspace "${key}" from app.json is missing.`);
            continue;
        }
        const compositionWidgetTypes = compositionWorkspaces.get(key);
        if (
            appWidgetTypes.length !== compositionWidgetTypes.length ||
            appWidgetTypes.some(
                (value, index) => value !== compositionWidgetTypes[index],
            )
        ) {
            errors.push(`workspace "${key}" widgetTypes must match app.json.`);
        }
    }
    for (const key of compositionWorkspaces.keys()) {
        if (!appWorkspaces.has(key)) {
            errors.push(`workspace "${key}" is not declared in app.json.`);
        }
    }
    return errors;
}

export function checkCompositions(workspaceRoot, inventory, registry) {
    const errors = [];
    const appOwners = [];
    const definitions = [];
    const { apps: configuredApps, errors: appSeedErrors } =
        loadConfiguredAppSeeds(workspaceRoot);
    errors.push(...appSeedErrors);
    const appsBySlug = new Map(configuredApps.map((app) => [app.slug, app]));
    for (const app of configuredApps) {
        if (!hasProject(registry, app.ownerProjectId)) {
            errors.push(
                `configuration/apps/${app.slug}/app.json: ownerProjectId "${app.ownerProjectId}" is not registered in configuration/projects.`,
            );
            continue;
        }
        appOwners.push({
            directory: `configuration/apps/${app.slug}`,
            projectId: app.ownerProjectId,
        });
    }
    const compositionFilesList = compositionFiles(workspaceRoot);
    for (const compositionFile of compositionFilesList) {
        const folderName = path.basename(path.dirname(compositionFile));
        let definition;
        try {
            definition = JSON.parse(fs.readFileSync(compositionFile, "utf8"));
        } catch (error) {
            errors.push(
                `configuration/apps/${folderName}/composition.json is not valid JSON: ${error instanceof Error ? error.message : String(error)}`,
            );
            continue;
        }
        if (
            definition &&
            typeof definition === "object" &&
            !Array.isArray(definition)
        ) {
            definitions.push(definition);
        }
        const compositionErrors = validateCompositionDefinition(definition, {
            apps: configuredApps,
            catalogue: inventory.widgets.map((widget) => ({
                widgetType: widget.metadata.type,
                publishes: widget.metadata.publishes,
                subscribes: widget.metadata.subscribes,
                projectId: widget.projectId,
            })),
            registry,
            workflowId: folderName,
        });
        const app = appsBySlug.get(folderName);
        if (app && definition && typeof definition === "object") {
            compositionErrors.push(
                ...compareAppComposition(app, definition, folderName),
            );
        }
        for (const error of compositionErrors) {
            errors.push(
                `configuration/apps/${folderName}/composition.json: ${error}`,
            );
        }
    }
    return {
        errors,
        count: compositionFilesList.length,
        appOwners,
        definitions,
    };
}
