import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
    readContainedName,
    readDevServerPort,
} from "./widgets/widget-config-readers.mjs";
import { readMetadataFromConstants } from "./widgets/widget-metadata.mjs";
import { toPosixPath } from "../shared/text/text.mjs";
import { scanWorkspaceProjects } from "./widgets/widget-inventory-scan.mjs";
import { readInteropMessageWireValues } from "./widgets/interop-wire-values.mjs";
import { readDomainGroupRegistry } from "./domain-groups.mjs";

export const DEFAULT_WORKSPACE_ROOT = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    "../..",
);

export { readInteropMessageWireValues };

export function loadWorkspaceInventory(workspaceRoot = DEFAULT_WORKSPACE_ROOT) {
    const { projects, errors } = scanWorkspaceProjects(workspaceRoot);
    const { groupsByDomain, errors: domainGroupErrors } =
        readDomainGroupRegistry(workspaceRoot);
    errors.push(...domainGroupErrors);
    const widgets = [];
    const seenWidgetTypes = new Map();
    const seenContainers = new Map();
    const seenPorts = new Map();

    for (const entry of projects) {
        if (!entry.isWidgetRemote) {
            continue;
        }
        const directory = entry.absoluteDirectory;
        const federationPath = path.join(
            directory,
            "module-federation.config.ts",
        );
        const rspackPath = path.join(directory, "rspack.config.ts");
        if (!fs.existsSync(federationPath) || !fs.existsSync(rspackPath)) {
            errors.push(
                `${entry.directory}: widget remotes require module-federation.config.ts and rspack.config.ts.`,
            );
            continue;
        }
        const container = readContainedName(
            fs.readFileSync(federationPath, "utf8"),
        );
        const port = readDevServerPort(fs.readFileSync(rspackPath, "utf8"));
        if (!container) {
            errors.push(
                `${entry.directory}: module-federation.config.ts does not declare a container name.`,
            );
        }
        if (!Number.isInteger(port) || port <= 0 || port > 65535) {
            errors.push(
                `${entry.directory}: rspack.config.ts does not declare a valid devServer port.`,
            );
        }
        const metadataResult = readMetadataFromConstants(
            path.join(directory, "src/app/constants"),
        );
        if (metadataResult.error || !metadataResult.metadata) {
            errors.push(
                `${entry.directory}: ${metadataResult.error ?? "widget metadata is invalid."}`,
            );
            continue;
        }
        const metadata = metadataResult.metadata;
        if (entry.widgetLayout?.layout === "grouped" && entry.domainId) {
            if (entry.widgetLayout.domainDirectory !== entry.domainId) {
                errors.push(
                    `${entry.directory}: grouped widget domain folder "${entry.widgetLayout.domainDirectory}" must match domain tag "${entry.domainId}".`,
                );
            }
            const groups = groupsByDomain.get(entry.domainId);
            if (!groups) {
                errors.push(
                    `${entry.directory}: domain "${entry.domainId}" has no configuration/domains/${entry.domainId}.json widget group record.`,
                );
            } else if (!groups.has(entry.widgetLayout.widgetGroupDirectory)) {
                errors.push(
                    `${entry.directory}: widget group "${entry.widgetLayout.widgetGroupDirectory}" is not registered for domain "${entry.domainId}" in configuration/domains/${entry.domainId}.json.`,
                );
            }
        }
        if (seenWidgetTypes.has(metadata.type)) {
            errors.push(
                `Duplicate widget type "${metadata.type}" in ${seenWidgetTypes.get(metadata.type)} and ${entry.directory}.`,
            );
        } else {
            seenWidgetTypes.set(metadata.type, entry.directory);
        }
        if (container) {
            if (seenContainers.has(container)) {
                errors.push(
                    `Duplicate federation container "${container}" in ${seenContainers.get(container)} and ${entry.directory}.`,
                );
            } else {
                seenContainers.set(container, entry.directory);
            }
        }
        if (Number.isInteger(port) && port > 0 && port <= 65535) {
            if (seenPorts.has(port)) {
                errors.push(
                    `Duplicate widget dev server port ${port} in ${seenPorts.get(port)} and ${entry.directory}.`,
                );
            } else {
                seenPorts.set(port, entry.directory);
            }
        }
        widgets.push({
            projectName: entry.projectName,
            directory: entry.directory,
            widgetName:
                entry.widgetLayout?.widgetName ?? path.basename(directory),
            layout: entry.widgetLayout?.layout ?? "invalid",
            domainDirectory: entry.widgetLayout?.domainDirectory ?? null,
            widgetGroupDirectory:
                entry.widgetLayout?.widgetGroupDirectory ?? null,
            tags: entry.tags,
            projectId: entry.projectId,
            domainId: entry.domainId,
            container,
            port,
            metadata,
            metadataFile: toPosixPath(
                path.relative(workspaceRoot, metadataResult.metadataFile),
            ),
        });
    }

    return {
        projects,
        widgets,
        messageWireValues: readInteropMessageWireValues(workspaceRoot),
        errors,
    };
}

export function loadWidgetCatalogue(workspaceRoot = DEFAULT_WORKSPACE_ROOT) {
    const inventory = loadWorkspaceInventory(workspaceRoot);
    if (inventory.errors.length > 0) {
        throw new Error(
            `Widget inventory is invalid:\n- ${inventory.errors.join("\n- ")}`,
        );
    }
    return inventory.widgets.map((widget) => ({
        widgetType: widget.metadata.type,
        name: widget.metadata.name,
        description: widget.metadata.description,
        category: widget.metadata.category,
        tags: widget.metadata.tags,
        publishes: widget.metadata.publishes,
        subscribes: widget.metadata.subscribes,
        projectId: widget.projectId,
        domainId: widget.domainId,
        widgetGroupId: widget.widgetGroupDirectory,
        container: widget.container,
        port: widget.port,
        directory: widget.directory,
    }));
}
