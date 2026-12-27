import fs from "node:fs";
import path from "node:path";
import { loadConfiguredAppSeeds } from "../../projects/records/app-seeds.mjs";
import { uniqueSorted } from "../../shared/text/text.mjs";
import { workspaceRoot } from "../repository/git.mjs";

function workspaceWidgetTypes(workspaces) {
    const map = new Map();
    for (const workspace of Array.isArray(workspaces) ? workspaces : []) {
        if (
            !workspace ||
            typeof workspace.key !== "string" ||
            workspace.key.trim().length === 0
        ) {
            continue;
        }
        const widgetTypes = Array.isArray(workspace.widgetTypes)
            ? workspace.widgetTypes
                  .filter((widgetType) => typeof widgetType === "string")
                  .map((widgetType) => widgetType.trim())
                  .filter((widgetType) => widgetType.length > 0)
            : [];
        map.set(workspace.key.trim(), widgetTypes);
    }
    return map;
}

function compareAppWorkspaces(app, composition, folderId) {
    const errors = [];
    if (composition.workflowId !== folderId) {
        errors.push(
            `configuration/apps/${folderId}/composition.json: workflowId must be "${folderId}".`,
        );
    }
    if (composition.appId !== app.id) {
        errors.push(
            `configuration/apps/${folderId}/composition.json: appId must match app.json id "${app.id}".`,
        );
    }
    const appWorkspaces = workspaceWidgetTypes(app.workspaces);
    const compositionWorkspaces = workspaceWidgetTypes(composition.workspaces);
    for (const key of appWorkspaces.keys()) {
        if (!compositionWorkspaces.has(key)) {
            errors.push(
                `configuration/apps/${folderId}/composition.json: workspace "${key}" from app.json is missing.`,
            );
        }
    }
    for (const key of compositionWorkspaces.keys()) {
        if (!appWorkspaces.has(key)) {
            errors.push(
                `configuration/apps/${folderId}/composition.json: workspace "${key}" is not declared in app.json.`,
            );
        }
    }
    for (const [key, appWidgetTypes] of appWorkspaces.entries()) {
        const compositionWidgetTypes = compositionWorkspaces.get(key);
        if (!compositionWidgetTypes) {
            continue;
        }
        const appSet = uniqueSorted(appWidgetTypes);
        const compositionSet = uniqueSorted(compositionWidgetTypes);
        if (
            appSet.length !== compositionSet.length ||
            appSet.some((value, index) => value !== compositionSet[index])
        ) {
            errors.push(
                `configuration/apps/${folderId}/composition.json: workspace "${key}" widgetTypes (${compositionSet.join(", ") || "none"}) must match app.json (${appSet.join(", ") || "none"}).`,
            );
        }
    }
    return errors;
}

export function loadDeploymentApps(workspaceRootPath = workspaceRoot) {
    const { apps, errors } = loadConfiguredAppSeeds(workspaceRootPath);
    if (errors.length > 0) {
        throw new Error(
            `Configured app seeds are invalid:\n- ${errors.join("\n- ")}`,
        );
    }
    const appsRoot = path.join(workspaceRootPath, "configuration", "apps");
    const configurationErrors = [];
    const descriptors = [];
    for (const app of apps) {
        const folderId = app.slug;
        const compositionPath = path.join(
            appsRoot,
            folderId,
            "composition.json",
        );
        let widgetTypes = app.workspaces.flatMap(
            (workspace) => workspace.widgetTypes,
        );
        let hasComposition = false;
        if (fs.existsSync(compositionPath)) {
            let composition;
            try {
                composition = JSON.parse(
                    fs.readFileSync(compositionPath, "utf8"),
                );
            } catch (error) {
                configurationErrors.push(
                    `configuration/apps/${folderId}/composition.json is not valid JSON: ${error instanceof Error ? error.message : String(error)}`,
                );
                continue;
            }
            const consistencyErrors = compareAppWorkspaces(
                app,
                composition,
                folderId,
            );
            configurationErrors.push(...consistencyErrors);
            if (consistencyErrors.length === 0) {
                hasComposition = true;
                widgetTypes = (composition.workspaces ?? []).flatMap(
                    (workspace) => workspace.widgetTypes ?? [],
                );
            }
        }
        descriptors.push({
            folderId,
            id: app.id,
            slug: app.slug,
            name: app.name,
            widgetTypes: uniqueSorted(
                widgetTypes.filter(
                    (widgetType) =>
                        typeof widgetType === "string" && widgetType.length > 0,
                ),
            ),
            hasComposition,
        });
    }
    if (configurationErrors.length > 0) {
        throw new Error(
            `Configured app compositions are invalid:\n- ${configurationErrors.join("\n- ")}`,
        );
    }
    return descriptors;
}
