import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { DOMAIN_ID_SET } from "./domains.mjs";
import { loadConfiguredAppSeeds } from "./app-seeds.mjs";
import { loadWorkspaceInventory } from "./widget-inventory.mjs";
import {
    buildCodeownersContent,
    readProjectRegistry,
    validateCodeowners,
} from "./project-registry.mjs";
import { validateCompositionDefinition } from "./composition.mjs";

const workspaceRoot = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    "../..",
);

const writeCodeowners = process.argv.includes("--write-codeowners");
const errors = [];

const inventory = loadWorkspaceInventory(workspaceRoot);
errors.push(...inventory.errors);

const { registry, errors: registryErrors } = readProjectRegistry(workspaceRoot);
errors.push(...registryErrors);

const { apps: configuredApps, errors: appSeedErrors } =
    loadConfiguredAppSeeds(workspaceRoot);
errors.push(...appSeedErrors);

const seenProjectNames = new Map();
const seenWidgetTypes = new Map();
const seenContainers = new Map();
const knownMessages = new Set(inventory.messageWireValues);

for (const project of inventory.projects) {
    if (seenProjectNames.has(project.projectName)) {
        errors.push(
            `Duplicate Nx project name "${project.projectName}" in ${seenProjectNames.get(project.projectName)} and ${project.directory}.`,
        );
    } else {
        seenProjectNames.set(project.projectName, project.directory);
    }
    const hasOwnershipTags =
        project.projectTags.length > 0 || project.domainTags.length > 0;
    const isWidgetRemote = project.tags.includes("type:widget-remote");
    if (hasOwnershipTags || isWidgetRemote) {
        if (project.projectTags.length !== 1) {
            errors.push(
                `${project.directory}: expected exactly one project:<id> tag, found ${project.projectTags.length}.`,
            );
        }
        if (project.domainTags.length !== 1) {
            errors.push(
                `${project.directory}: expected exactly one domain:<id> tag, found ${project.domainTags.length}.`,
            );
        }
        if (project.projectId) {
            const record = registry.get(project.projectId);
            if (!record) {
                errors.push(
                    `${project.directory}: project tag "${project.projectId}" is not registered in configuration/projects.`,
                );
            } else if (
                project.domainId &&
                record.domainId !== project.domainId
            ) {
                errors.push(
                    `${project.directory}: domain tag "${project.domainId}" does not match registry domain "${record.domainId}" for project "${record.projectId}".`,
                );
            }
        }
        if (project.domainId && !DOMAIN_ID_SET.has(project.domainId)) {
            errors.push(
                `${project.directory}: domain tag "${project.domainId}" is not in the provisional domain taxonomy.`,
            );
        }
    }
}

for (const widget of inventory.widgets) {
    const metadata = widget.metadata;
    const type = metadata.type;
    if (seenWidgetTypes.has(type)) {
        errors.push(
            `Duplicate widget type "${type}" in ${seenWidgetTypes.get(type)} and ${widget.directory}.`,
        );
    } else {
        seenWidgetTypes.set(type, widget.directory);
    }
    if (seenContainers.has(widget.container)) {
        errors.push(
            `Duplicate federation container "${widget.container}" in ${seenContainers.get(widget.container)} and ${widget.directory}.`,
        );
    } else {
        seenContainers.set(widget.container, widget.directory);
    }
    if (!widget.projectId) {
        errors.push(
            `${widget.directory}: widget remote is missing a project:<id> tag.`,
        );
    }
    if (!widget.domainId) {
        errors.push(
            `${widget.directory}: widget remote is missing a domain:<id> tag.`,
        );
    }
    if (!widget.tags.includes("scope:widgets")) {
        errors.push(
            `${widget.directory}: widget remote must carry scope:widgets.`,
        );
    }
    for (const field of ["type", "name", "description", "category"]) {
        if (
            typeof metadata[field] !== "string" ||
            metadata[field].trim().length === 0
        ) {
            errors.push(
                `${widget.directory}: widget metadata ${field} must be a non-empty string.`,
            );
        }
    }
    if (!Array.isArray(metadata.tags)) {
        errors.push(
            `${widget.directory}: widget metadata tags must be an array.`,
        );
    }
    for (const message of [...metadata.publishes, ...metadata.subscribes]) {
        if (knownMessages.size > 0 && !knownMessages.has(message)) {
            errors.push(
                `${widget.directory}: widget metadata references unknown interop message "${message}".`,
            );
        }
    }
}

const appsRoot = path.join(workspaceRoot, "configuration", "apps");
const compositionFiles = fs.existsSync(appsRoot)
    ? fs
          .readdirSync(appsRoot, { withFileTypes: true })
          .filter((entry) => entry.isDirectory())
          .map((entry) => path.join(appsRoot, entry.name, "composition.json"))
          .filter((filePath) => fs.existsSync(filePath))
          .sort()
    : [];

for (const compositionFile of compositionFiles) {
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
}

if (writeCodeowners && errors.length === 0) {
    const content = buildCodeownersContent({
        registry,
        projects: inventory.projects,
    });
    const codeownersPath = path.join(workspaceRoot, ".github", "CODEOWNERS");
    fs.mkdirSync(path.dirname(codeownersPath), { recursive: true });
    fs.writeFileSync(codeownersPath, content, "utf8");
    console.log(`[projects] Wrote .github/CODEOWNERS.`);
}

if (!writeCodeowners) {
    errors.push(
        ...validateCodeowners({
            workspaceRoot,
            registry,
            projects: inventory.projects,
        }),
    );
}

if (errors.length > 0) {
    console.error("[projects] Project registry check failed:");
    for (const error of errors) {
        console.error(`  - ${error}`);
    }
    process.exit(1);
}

console.log(
    `[projects] Project registry, ownership tags, widget catalogue and CODEOWNERS are consistent: ${registry.size} project${registry.size === 1 ? "" : "s"}, ${inventory.widgets.length} widget remote${inventory.widgets.length === 1 ? "" : "s"}, ${compositionFiles.length} composition${compositionFiles.length === 1 ? "" : "s"}.`,
);
