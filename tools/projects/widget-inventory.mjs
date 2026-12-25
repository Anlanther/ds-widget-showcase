import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

export const DEFAULT_WORKSPACE_ROOT = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    "../..",
);

const SKIP_DIRECTORIES = new Set([
    "node_modules",
    "dist",
    "tmp",
    ".nx",
    ".git",
    "out-tsc",
]);

function toPosixPath(value) {
    return value.split(path.sep).join("/");
}

function collectProjectFiles(rootDirectory, currentDirectory, results) {
    if (!fs.existsSync(currentDirectory)) {
        return;
    }
    const projectFile = path.join(currentDirectory, "project.json");
    if (fs.existsSync(projectFile)) {
        results.push(projectFile);
        return;
    }
    let entries;
    try {
        entries = fs.readdirSync(currentDirectory, { withFileTypes: true });
    } catch {
        return;
    }
    for (const entry of entries
        .filter(
            (candidate) =>
                candidate.isDirectory() &&
                !SKIP_DIRECTORIES.has(candidate.name),
        )
        .sort((first, second) => first.name.localeCompare(second.name))) {
        collectProjectFiles(
            rootDirectory,
            path.join(currentDirectory, entry.name),
            results,
        );
    }
}

function readStringProperty(node, sourceFile, propertyName) {
    for (const property of node.properties) {
        if (!ts.isPropertyAssignment(property)) {
            continue;
        }
        const name = property.name.getText(sourceFile);
        if (name !== propertyName) {
            continue;
        }
        const initializer = property.initializer;
        if (
            ts.isStringLiteral(initializer) ||
            ts.isNoSubstitutionTemplateLiteral(initializer)
        ) {
            return initializer.text;
        }
        return null;
    }
    return undefined;
}

function readStringArrayProperty(node, sourceFile, propertyName) {
    for (const property of node.properties) {
        if (!ts.isPropertyAssignment(property)) {
            continue;
        }
        const name = property.name.getText(sourceFile);
        if (name !== propertyName) {
            continue;
        }
        const initializer = property.initializer;
        if (!ts.isArrayLiteralExpression(initializer)) {
            return null;
        }
        const values = [];
        for (const element of initializer.elements) {
            if (
                ts.isStringLiteral(element) ||
                ts.isNoSubstitutionTemplateLiteral(element)
            ) {
                values.push(element.text);
            } else {
                return null;
            }
        }
        return values;
    }
    return undefined;
}

function readMetadataFile(filePath) {
    const text = fs.readFileSync(filePath, "utf8");
    const sourceFile = ts.createSourceFile(
        filePath,
        text,
        ts.ScriptTarget.Latest,
        true,
        ts.ScriptKind.TS,
    );
    let metadata;
    const visit = (node) => {
        if (metadata === undefined && ts.isObjectLiteralExpression(node)) {
            const type = readStringProperty(node, sourceFile, "type");
            if (typeof type === "string" && type.trim().length > 0) {
                metadata = {
                    type,
                    name: readStringProperty(node, sourceFile, "name"),
                    description: readStringProperty(
                        node,
                        sourceFile,
                        "description",
                    ),
                    category: readStringProperty(node, sourceFile, "category"),
                    tags: readStringArrayProperty(node, sourceFile, "tags"),
                    publishes: readStringArrayProperty(
                        node,
                        sourceFile,
                        "publishes",
                    ),
                    subscribes: readStringArrayProperty(
                        node,
                        sourceFile,
                        "subscribes",
                    ),
                };
                return;
            }
        }
        ts.forEachChild(node, visit);
    };
    visit(sourceFile);
    return metadata;
}

function readMetadataFromConstants(constantsDirectory) {
    if (!fs.existsSync(constantsDirectory)) {
        return {
            metadata: undefined,
            metadataFile: undefined,
            error: "src/app/constants does not exist.",
        };
    }
    const files = fs
        .readdirSync(constantsDirectory)
        .filter((name) => name.endsWith(".metadata.ts"))
        .sort();
    if (files.length !== 1) {
        return {
            metadata: undefined,
            metadataFile: undefined,
            error: `expected exactly one *.metadata.ts file in src/app/constants, found ${files.length}.`,
        };
    }
    const metadataFile = toPosixPath(path.join(constantsDirectory, files[0]));
    try {
        const metadata = readMetadataFile(metadataFile);
        if (!metadata) {
            return {
                metadata: undefined,
                metadataFile,
                error: "no widget metadata object with a string type was found.",
            };
        }
        if (
            metadata.name === null ||
            metadata.description === null ||
            metadata.category === null
        ) {
            return {
                metadata: undefined,
                metadataFile,
                error: "name, description, and category must be string literals.",
            };
        }
        if (
            metadata.tags === null ||
            metadata.publishes === null ||
            metadata.subscribes === null
        ) {
            return {
                metadata: undefined,
                metadataFile,
                error: "tags, publishes, and subscribes must be string array literals when present.",
            };
        }
        return {
            metadata: {
                ...metadata,
                tags: metadata.tags ?? [],
                publishes: metadata.publishes ?? [],
                subscribes: metadata.subscribes ?? [],
            },
            metadataFile,
            error: undefined,
        };
    } catch (error) {
        return {
            metadata: undefined,
            metadataFile,
            error: error instanceof Error ? error.message : String(error),
        };
    }
}

function readContainedName(source) {
    return source.match(/\bname:\s*["']([^"']+)["']/)?.[1];
}

function readDevServerPort(source) {
    const raw = source.match(
        /devServer\s*:\s*\{[\s\S]*?\bport\s*:\s*(\d+)/,
    )?.[1];
    return raw === undefined ? NaN : Number(raw);
}

export function readInteropMessageWireValues(
    workspaceRoot = DEFAULT_WORKSPACE_ROOT,
) {
    const filePath = path.join(
        workspaceRoot,
        "libs/interop/src/lib/messages/message-type.ts",
    );
    if (!fs.existsSync(filePath)) {
        return [];
    }
    const sourceFile = ts.createSourceFile(
        filePath,
        fs.readFileSync(filePath, "utf8"),
        ts.ScriptTarget.Latest,
        true,
        ts.ScriptKind.TS,
    );
    const values = [];
    const visit = (node) => {
        if (
            ts.isEnumDeclaration(node) &&
            node.name.text === "InteropMessageType"
        ) {
            for (const member of node.members) {
                if (
                    member.initializer &&
                    ts.isStringLiteral(member.initializer)
                ) {
                    values.push(member.initializer.text);
                }
            }
        }
        ts.forEachChild(node, visit);
    };
    visit(sourceFile);
    return values;
}

function widgetLayoutFor(relativeDirectory) {
    const prefix = "apps/widgets/";
    if (!relativeDirectory.startsWith(prefix)) {
        return null;
    }
    const segments = relativeDirectory.slice(prefix.length).split("/");
    if (segments.length === 1 && segments[0].length > 0) {
        return {
            layout: "flat",
            widgetName: segments[0],
            domainDirectory: null,
        };
    }
    if (
        segments.length === 2 &&
        segments[0].length > 0 &&
        segments[1].length > 0
    ) {
        return {
            layout: "nested",
            widgetName: segments[1],
            domainDirectory: segments[0],
        };
    }
    return {
        layout: "invalid",
        widgetName: segments[segments.length - 1] ?? "",
        domainDirectory: null,
    };
}

export function loadWorkspaceInventory(workspaceRoot = DEFAULT_WORKSPACE_ROOT) {
    const errors = [];
    const projectFiles = [];
    collectProjectFiles(
        workspaceRoot,
        path.join(workspaceRoot, "apps"),
        projectFiles,
    );
    collectProjectFiles(
        workspaceRoot,
        path.join(workspaceRoot, "libs"),
        projectFiles,
    );
    const projects = [];
    const widgets = [];
    const seenProjectNames = new Map();
    const seenWidgetTypes = new Map();
    const seenContainers = new Map();
    const seenPorts = new Map();

    for (const projectFile of projectFiles.sort()) {
        const directory = path.dirname(projectFile);
        const relativeDirectory = toPosixPath(
            path.relative(workspaceRoot, directory),
        );
        let project;
        try {
            project = JSON.parse(fs.readFileSync(projectFile, "utf8"));
        } catch (error) {
            errors.push(
                `${relativeDirectory}/project.json is not valid JSON: ${error instanceof Error ? error.message : String(error)}`,
            );
            continue;
        }
        const tags = Array.isArray(project.tags)
            ? project.tags.filter((tag) => typeof tag === "string")
            : [];
        const projectTags = tags
            .filter((tag) => tag.startsWith("project:"))
            .map((tag) => tag.slice("project:".length));
        const domainTags = tags
            .filter((tag) => tag.startsWith("domain:"))
            .map((tag) => tag.slice("domain:".length));
        const projectName =
            typeof project.name === "string"
                ? project.name
                : path.basename(directory);
        if (seenProjectNames.has(projectName)) {
            errors.push(
                `Duplicate Nx project name "${projectName}" in ${seenProjectNames.get(projectName)} and ${relativeDirectory}.`,
            );
        } else {
            seenProjectNames.set(projectName, relativeDirectory);
        }
        const entry = {
            projectName,
            directory: relativeDirectory,
            tags,
            projectTags,
            domainTags,
            projectId: projectTags[0],
            domainId: domainTags[0],
        };
        projects.push(entry);
        const isWidgetRemote = tags.includes("type:widget-remote");
        const widgetLayout = widgetLayoutFor(relativeDirectory);
        const isWidgetPath = widgetLayout !== null;
        if (isWidgetRemote && !isWidgetPath) {
            errors.push(
                `${relativeDirectory}: type:widget-remote projects must live under apps/widgets.`,
            );
        }
        if (isWidgetPath && !isWidgetRemote) {
            errors.push(
                `${relativeDirectory}: projects under apps/widgets must carry type:widget-remote.`,
            );
        }
        if (widgetLayout?.layout === "invalid") {
            errors.push(
                `${relativeDirectory}: widget remotes must live at apps/widgets/<widget> or apps/widgets/<domain>/<widget>.`,
            );
        }
        if (!isWidgetRemote) {
            continue;
        }
        const federationPath = path.join(
            directory,
            "module-federation.config.ts",
        );
        const rspackPath = path.join(directory, "rspack.config.ts");
        if (!fs.existsSync(federationPath) || !fs.existsSync(rspackPath)) {
            errors.push(
                `${relativeDirectory}: widget remotes require module-federation.config.ts and rspack.config.ts.`,
            );
            continue;
        }
        const container = readContainedName(
            fs.readFileSync(federationPath, "utf8"),
        );
        const port = readDevServerPort(fs.readFileSync(rspackPath, "utf8"));
        if (!container) {
            errors.push(
                `${relativeDirectory}: module-federation.config.ts does not declare a container name.`,
            );
        }
        if (!Number.isInteger(port) || port <= 0 || port > 65535) {
            errors.push(
                `${relativeDirectory}: rspack.config.ts does not declare a valid devServer port.`,
            );
        }
        const metadataResult = readMetadataFromConstants(
            path.join(directory, "src/app/constants"),
        );
        if (metadataResult.error || !metadataResult.metadata) {
            errors.push(
                `${relativeDirectory}: ${metadataResult.error ?? "widget metadata is invalid."}`,
            );
            continue;
        }
        const metadata = metadataResult.metadata;
        if (widgetLayout?.layout === "nested" && entry.domainId) {
            if (widgetLayout.domainDirectory !== entry.domainId) {
                errors.push(
                    `${relativeDirectory}: nested widget domain folder "${widgetLayout.domainDirectory}" must match domain tag "${entry.domainId}".`,
                );
            }
        }
        if (seenWidgetTypes.has(metadata.type)) {
            errors.push(
                `Duplicate widget type "${metadata.type}" in ${seenWidgetTypes.get(metadata.type)} and ${relativeDirectory}.`,
            );
        } else {
            seenWidgetTypes.set(metadata.type, relativeDirectory);
        }
        if (container) {
            if (seenContainers.has(container)) {
                errors.push(
                    `Duplicate federation container "${container}" in ${seenContainers.get(container)} and ${relativeDirectory}.`,
                );
            } else {
                seenContainers.set(container, relativeDirectory);
            }
        }
        if (Number.isInteger(port) && port > 0 && port <= 65535) {
            if (seenPorts.has(port)) {
                errors.push(
                    `Duplicate widget dev server port ${port} in ${seenPorts.get(port)} and ${relativeDirectory}.`,
                );
            } else {
                seenPorts.set(port, relativeDirectory);
            }
        }
        widgets.push({
            projectName: entry.projectName,
            directory: relativeDirectory,
            widgetName: widgetLayout?.widgetName ?? path.basename(directory),
            layout: widgetLayout?.layout ?? "invalid",
            domainDirectory: widgetLayout?.domainDirectory ?? null,
            tags,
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
        container: widget.container,
        port: widget.port,
        directory: widget.directory,
    }));
}
