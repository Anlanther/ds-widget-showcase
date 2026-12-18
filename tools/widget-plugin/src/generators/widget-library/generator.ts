import { Tree, generateFiles, names } from "@nx/devkit";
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
const CI_PATH = ".github/workflows/ci.yml";
const DEV_CONTAINER_PATH = ".devcontainer/devcontainer.json";
const DEV_SERVER_PORT = 4201;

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
    const port = options.port ?? nextPort(manifest);

    if (Object.values(manifest).some((entry) => entry.includes(`:${port}/`))) {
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
    addCiProject(tree, `widgets-${widgetName}`);
    addForwardedPort(tree, port);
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

function nextPort(manifest: Record<string, string>): number {
    const ports = Object.values(manifest)
        .map((entry) => Number(new URL(entry).port))
        .filter((port) => Number.isFinite(port));
    return ports.length > 0
        ? Math.max(...ports, DEV_SERVER_PORT - 1) + 1
        : DEV_SERVER_PORT;
}

function addForwardedPort(tree: Tree, port: number): void {
    if (!tree.exists(DEV_CONTAINER_PATH)) {
        return;
    }
    const devContainer = JSON.parse(
        tree.read(DEV_CONTAINER_PATH, "utf-8") ?? "{}",
    );
    const forwardPorts: unknown[] = Array.isArray(devContainer.forwardPorts)
        ? devContainer.forwardPorts
        : [];
    const alreadyForwarded = forwardPorts.some((entry) => {
        if (entry === port) {
            return true;
        }
        if (typeof entry === "string") {
            return entry === `${port}` || entry.endsWith(`:${port}`);
        }
        return false;
    });
    if (alreadyForwarded) {
        return;
    }
    devContainer.forwardPorts = [...forwardPorts, port].sort(
        (first, second) => {
            if (typeof first === "number" && typeof second === "number") {
                return first - second;
            }
            return String(first).localeCompare(String(second));
        },
    );
    writeJson(tree, DEV_CONTAINER_PATH, devContainer);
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

function addCiProject(tree: Tree, project: string): void {
    if (!tree.exists(CI_PATH)) {
        return;
    }
    const content = tree.read(CI_PATH, "utf-8") ?? "";
    if (content.includes(project)) {
        return;
    }
    const updated = content
        .split("\n")
        .map((line) => {
            if (
                (line.includes("nx run-many -t lint -p ") ||
                    line.includes("nx run-many -t build -p ")) &&
                line.includes(",showcase")
            ) {
                return line.replace(",showcase", `,${project},showcase`);
            }
            return line;
        })
        .join("\n");
    tree.write(CI_PATH, updated);
}
