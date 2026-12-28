import { Tree, generateFiles, names } from "@nx/devkit";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import * as path from "path";

interface WidgetLibraryGeneratorSchema {
    readonly name: string;
    readonly project: string;
    readonly group: string;
    readonly port?: number;
    readonly icon?: string;
    readonly type?: string;
    readonly description?: string;
    readonly category?: string;
    readonly tags?: string;
}

interface ProjectRecord {
    readonly projectId: string;
    readonly domainId: string;
}

interface RegistryResult {
    readonly registry: Map<string, ProjectRecord>;
    readonly errors: string[];
}

interface InventoryWidget {
    readonly directory: string;
    readonly widgetName: string;
    readonly projectName: string;
    readonly container: string;
    readonly port: number;
    readonly projectId?: string;
    readonly domainId?: string;
    readonly metadata: { readonly type: string };
}

interface InventoryResult {
    readonly widgets: InventoryWidget[];
    readonly errors: string[];
}

const KEBAB_CASE = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const WORKSPACE_ROOT = path.resolve(__dirname, "../../../../..");
const NX_JSON_PATH = "nx.json";
const requireFromHere = createRequire(__filename);

function toTitleCase(value: string): string {
    return value
        .split("-")
        .filter((word) => word.length > 0)
        .map((word) => `${word.charAt(0).toUpperCase()}${word.slice(1)}`)
        .join(" ");
}

function parseTags(
    value: string | undefined,
    fallback: string,
): readonly string[] {
    const seen = new Set<string>();
    const tags: string[] = [];
    for (const raw of (value ?? fallback).split(",")) {
        const tag = raw.trim();
        const key = tag.toLowerCase();
        if (!tag || seen.has(key)) {
            continue;
        }
        seen.add(key);
        tags.push(tag);
    }
    return tags;
}

const PORTS_CONFIG = JSON.parse(
    readFileSync(path.join(WORKSPACE_ROOT, "tools/ports/ports.json"), "utf-8"),
) as Record<string, unknown>;
const WIDGET_PORTS = PORTS_CONFIG["widgets"] as {
    readonly start: number;
    readonly end: number;
};
const WIDGET_PORT_START = WIDGET_PORTS.start;
const WIDGET_PORT_END = WIDGET_PORTS.end;
const RESERVED_PORTS = Object.entries(PORTS_CONFIG)
    .filter(([key, value]) => key !== "widgets" && typeof value === "number")
    .map(([, value]) => value as number);

function isWidgetPort(port: number): boolean {
    return (
        Number.isInteger(port) &&
        port >= WIDGET_PORT_START &&
        port <= WIDGET_PORT_END
    );
}

function isReservedPort(port: number): boolean {
    return RESERVED_PORTS.includes(port);
}

function allocateWidgetPort(usedPorts: readonly number[]): number {
    const used = new Set(usedPorts);
    for (let port = WIDGET_PORT_START; port <= WIDGET_PORT_END; port += 1) {
        if (!used.has(port) && !isReservedPort(port)) {
            return port;
        }
    }
    throw new Error(
        `No free widget port in range ${WIDGET_PORT_START}-${WIDGET_PORT_END}.`,
    );
}

function loadWorkspaceModules(): {
    readProjectRegistry: (workspaceRoot: string) => RegistryResult;
    loadWorkspaceInventory: (workspaceRoot: string) => InventoryResult;
    readDomainGroupRegistry: (workspaceRoot: string) => {
        readonly groupsByDomain: Map<string, Map<string, unknown>>;
        readonly errors: string[];
    };
} {
    return {
        ...requireFromHere(
            path.join(WORKSPACE_ROOT, "tools/projects/project-registry.mjs"),
        ),
        ...requireFromHere(
            path.join(WORKSPACE_ROOT, "tools/projects/widget-inventory.mjs"),
        ),
        ...requireFromHere(
            path.join(WORKSPACE_ROOT, "tools/projects/domain-groups.mjs"),
        ),
    };
}

export default function widgetLibraryGenerator(
    tree: Tree,
    options: WidgetLibraryGeneratorSchema,
): void {
    const rawName = options.name.trim().toLowerCase();
    const widgetName = rawName.endsWith("-widget")
        ? rawName.slice(0, -"-widget".length)
        : rawName;

    if (!KEBAB_CASE.test(widgetName)) {
        throw new Error(
            `Widget name "${options.name}" must be kebab-case, for example notes.`,
        );
    }

    const projectId = options.project?.trim();
    const {
        readProjectRegistry,
        loadWorkspaceInventory,
        readDomainGroupRegistry,
    } = loadWorkspaceModules();
    const { registry, errors: registryErrors } =
        readProjectRegistry(WORKSPACE_ROOT);
    if (registryErrors.length > 0) {
        throw new Error(
            `Project registry is invalid:\n- ${registryErrors.join("\n- ")}`,
        );
    }
    if (!projectId) {
        throw new Error(
            `Pass --project <project-id>. Registered projects: ${Array.from(registry.keys()).sort().join(", ")}.`,
        );
    }
    const project = registry.get(projectId);
    if (!project) {
        throw new Error(
            `Unknown project "${projectId}". Registered projects: ${Array.from(registry.keys()).sort().join(", ")}.`,
        );
    }
    const domainId = project.domainId;
    const groupId = options.group?.trim();
    if (!groupId || !KEBAB_CASE.test(groupId)) {
        throw new Error(
            `Pass --group <widget-group-id> in kebab-case. Registered groups are stored in configuration/domains/${domainId}.json.`,
        );
    }
    const { groupsByDomain, errors: domainGroupErrors } =
        readDomainGroupRegistry(WORKSPACE_ROOT);
    if (domainGroupErrors.length > 0) {
        throw new Error(
            `Domain group registry is invalid:\n- ${domainGroupErrors.join("\n- ")}`,
        );
    }
    const domainGroups = groupsByDomain.get(domainId);
    if (!domainGroups?.has(groupId)) {
        throw new Error(
            `Unknown widget group "${groupId}" for domain "${domainId}". Registered groups: ${
                Array.from(domainGroups?.keys() ?? [])
                    .sort()
                    .join(", ") || "none"
            }.`,
        );
    }

    const { widgets: existingWidgets, errors: inventoryErrors } =
        loadWorkspaceInventory(WORKSPACE_ROOT);
    if (inventoryErrors.length > 0) {
        throw new Error(
            `Widget inventory is invalid:\n- ${inventoryErrors.join("\n- ")}`,
        );
    }

    const widgetPath = `apps/widgets/${domainId}/${groupId}/${widgetName}`;
    if (
        tree.exists(widgetPath) ||
        existingWidgets.some((widget) => widget.widgetName === widgetName)
    ) {
        throw new Error(`Widget remote ${widgetName} already exists.`);
    }

    const baseName = widgetName;
    const baseNames = names(baseName);
    const basePropertyName = baseName
        .split("-")
        .filter((word) => word.length > 0)
        .map((word, index) =>
            index === 0
                ? word
                : `${word.charAt(0).toUpperCase()}${word.slice(1)}`,
        )
        .join("");
    const widgetNames = names(widgetName);
    const containerName = `widgets_${widgetName}`.replace(
        /[^a-zA-Z0-9_$]/g,
        "_",
    );
    if (
        existingWidgets.some(
            (widget) => widget.projectName === `widgets-${widgetName}`,
        )
    ) {
        throw new Error(
            `Nx project "widgets-${widgetName}" is already used by another remote.`,
        );
    }
    if (existingWidgets.some((widget) => widget.container === containerName)) {
        throw new Error(
            `Federation container "${containerName}" is already used by another remote.`,
        );
    }
    const metadataName = baseName
        .split("-")
        .map((word) => `${word.charAt(0).toUpperCase()}${word.slice(1)}`)
        .join(" ");
    const widgetTitle = `${metadataName} Widget`;
    const metadataType = options.type?.trim() || widgetName;
    if (!KEBAB_CASE.test(metadataType)) {
        throw new Error(
            `Widget type "${options.type}" must be kebab-case, for example notes.`,
        );
    }
    if (
        existingWidgets.some((widget) => widget.metadata.type === metadataType)
    ) {
        throw new Error(
            `Widget type "${metadataType}" is already used by another remote.`,
        );
    }
    const description =
        options.description?.trim() ||
        `${metadataName} widget for the workspace.`;
    const category = options.category?.trim() || "General";
    const tags = parseTags(options.tags, widgetName);
    const icon = options.icon ?? "grid";

    const usedPorts = existingWidgets.map((widget) => widget.port);
    const port = options.port ?? allocateWidgetPort(usedPorts);

    if (isReservedPort(port)) {
        throw new Error(`Port ${port} is reserved for a workspace service.`);
    }
    if (!Number.isInteger(port) || !isWidgetPort(port)) {
        throw new Error(
            `Port ${port} is outside the widget remote port range ${WIDGET_PORT_START}-${WIDGET_PORT_END}.`,
        );
    }
    if (usedPorts.includes(port)) {
        throw new Error(`Port ${port} is already used by another remote.`);
    }

    generateFiles(tree, path.join(__dirname, "files"), widgetPath, {
        widgetName,
        widgetClassName: widgetNames.className,
        widgetTitle,
        containerName,
        port,
        projectId,
        domainId,
        domainTitle: toTitleCase(domainId),
        groupId,
        groupTitle: toTitleCase(groupId),
        icon,
        iconLiteral: JSON.stringify(icon),
        metadataType,
        metadataTypeLiteral: JSON.stringify(metadataType),
        metadataName,
        metadataNameLiteral: JSON.stringify(metadataName),
        descriptionLiteral: JSON.stringify(description),
        categoryLiteral: JSON.stringify(category),
        tagsLiteral: tags.map((tag) => JSON.stringify(tag)).join(", "),
        metadataConstantName: `${baseNames.constantName}_WIDGET_METADATA`,
        baseName,
        baseClassName: baseNames.className,
        basePropertyName,
        constantName: baseNames.constantName,
    });

    tree.write(
        `configuration/widgets/${metadataType}.json`,
        `${JSON.stringify(
            {
                schemaVersion: 1,
                widgetType: metadataType,
                lifecycle: { status: "experimental", reviewBy: "2027-12-31" },
            },
            null,
            4,
        )}\n`,
    );

    ensureRspackPlugin(tree);
}

function writeJson(tree: Tree, filePath: string, value: unknown): void {
    tree.write(filePath, `${JSON.stringify(value, null, 4)}\n`);
}

function ensureRspackPlugin(tree: Tree): void {
    if (!tree.exists(NX_JSON_PATH)) {
        return;
    }
    const nxJson = JSON.parse(tree.read(NX_JSON_PATH, "utf-8") ?? "{}");
    const plugins: unknown[] = nxJson.plugins ?? [];
    const hasRspackPlugin = plugins.some(
        (plugin) =>
            plugin === "@nx/rspack/plugin" ||
            (typeof plugin === "object" &&
                plugin !== null &&
                "plugin" in plugin &&
                plugin.plugin === "@nx/rspack/plugin"),
    );
    if (!hasRspackPlugin) {
        nxJson.plugins = [...plugins, "@nx/rspack/plugin"];
        writeJson(tree, NX_JSON_PATH, nxJson);
    }
}
