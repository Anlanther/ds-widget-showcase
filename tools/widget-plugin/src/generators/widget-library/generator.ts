import { Tree, generateFiles, names } from "@nx/devkit";
import { readFileSync } from "node:fs";
import * as path from "path";

interface WidgetLibraryGeneratorSchema {
    readonly name: string;
    readonly port?: number;
    readonly icon?: string;
    readonly type?: string;
    readonly description?: string;
    readonly category?: string;
    readonly tags?: string;
}

const KEBAB_CASE = /^[a-z0-9]+(-[a-z0-9]+)*$/;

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
const MANIFEST_PATH = "apps/showcase/public/module-federation.manifest.json";
const SHOWCASE_PROJECT_PATH = "apps/showcase/project.json";
const NX_JSON_PATH = "nx.json";

const PORTS_CONFIG = JSON.parse(
    readFileSync(path.join(__dirname, "../../../../ports/ports.json"), "utf-8"),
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

    const widgetPath = `apps/widgets/${widgetName}`;
    if (tree.exists(widgetPath)) {
        throw new Error(`Widget remote ${widgetPath} already exists.`);
    }

    const baseName = widgetName;
    const baseNames = names(baseName);
    const widgetNames = names(widgetName);
    const containerName = `widgets_${widgetName}`.replace(
        /[^a-zA-Z0-9_$]/g,
        "_",
    );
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
    const description =
        options.description?.trim() ||
        `${metadataName} widget for the workspace.`;
    const category = options.category?.trim() || "General";
    const tags = parseTags(options.tags, widgetName);
    const icon = options.icon ?? "grid";

    const manifest = readManifest(tree);
    const usedPorts = manifestPorts(manifest);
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
        constantName: baseNames.constantName,
    });

    manifest[containerName] = `http://localhost:${port}/remoteEntry.js`;
    writeJson(tree, MANIFEST_PATH, manifest);
    addImplicitDependency(tree, `widgets-${widgetName}`);
    ensureRspackPlugin(tree);
}

function readManifest(tree: Tree): Record<string, string> {
    if (!tree.exists(MANIFEST_PATH)) {
        return {};
    }
    return JSON.parse(tree.read(MANIFEST_PATH, "utf-8") ?? "{}");
}

function writeJson(tree: Tree, filePath: string, value: unknown): void {
    tree.write(filePath, `${JSON.stringify(value, null, 4)}\n`);
}

function manifestPorts(manifest: Record<string, string>): number[] {
    return Object.values(manifest)
        .map((entry) => {
            try {
                return Number(new URL(entry).port);
            } catch {
                return NaN;
            }
        })
        .filter((port) => Number.isInteger(port) && port > 0);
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

function addImplicitDependency(tree: Tree, project: string): void {
    if (!tree.exists(SHOWCASE_PROJECT_PATH)) {
        return;
    }
    const showcase = JSON.parse(
        tree.read(SHOWCASE_PROJECT_PATH, "utf-8") ?? "{}",
    );
    const dependencies: string[] = showcase.implicitDependencies ?? [];
    if (!dependencies.includes(project)) {
        showcase.implicitDependencies = [...dependencies, project].sort();
        writeJson(tree, SHOWCASE_PROJECT_PATH, showcase);
    }
}
