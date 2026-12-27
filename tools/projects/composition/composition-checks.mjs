import fs from "node:fs";
import path from "node:path";
import { loadConfiguredAppSeeds } from "../records/app-seeds.mjs";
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

export function checkCompositions(workspaceRoot, inventory, registry) {
    const errors = [];
    const appOwners = [];
    const definitions = [];
    const { apps: configuredApps, errors: appSeedErrors } =
        loadConfiguredAppSeeds(workspaceRoot);
    errors.push(...appSeedErrors);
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
        for (const error of compositionErrors) {
            errors.push(
                `configuration/apps/${folderName}/composition.json: ${error}`,
            );
        }
        if (
            typeof definition?.ownerProjectId === "string" &&
            !compositionErrors.some((error) => error.includes("ownerProjectId"))
        ) {
            appOwners.push({
                directory: `configuration/apps/${folderName}`,
                projectId: definition.ownerProjectId,
            });
        }
    }
    return {
        errors,
        count: compositionFilesList.length,
        appOwners,
        definitions,
    };
}
