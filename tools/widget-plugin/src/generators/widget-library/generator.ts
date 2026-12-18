import { Tree, generateFiles, names } from "@nx/devkit";
import * as path from "path";

interface WidgetLibraryGeneratorSchema {
    readonly name: string;
    readonly port?: number;
    readonly icon?: string;
}

const KEBAB_CASE = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const MANIFEST_PATH = "apps/showcase/public/module-federation.manifest.json";
const SHOWCASE_PROJECT_PATH = "apps/showcase/project.json";
const NX_JSON_PATH = "nx.json";
const CI_PATH = ".github/workflows/ci.yml";
const DEV_SERVER_PORT = 4201;

export default function widgetLibraryGenerator(
    tree: Tree,
    options: WidgetLibraryGeneratorSchema,
): void {
    const rawName = options.name.trim().toLowerCase();
    const widgetName = rawName.endsWith("-widget")
        ? rawName
        : `${rawName}-widget`;

    if (!KEBAB_CASE.test(widgetName)) {
        throw new Error(
            `Widget name "${options.name}" must be kebab-case, for example notes or notes-widget.`,
        );
    }

    const widgetPath = `apps/widgets/${widgetName}`;
    if (tree.exists(widgetPath)) {
        throw new Error(`Widget remote ${widgetPath} already exists.`);
    }

    const baseName = widgetName.replace(/-widget$/, "");
    const baseNames = names(baseName);
    const widgetNames = names(widgetName);
    const containerName = `widgets_${widgetName}`.replace(
        /[^a-zA-Z0-9_$]/g,
        "_",
    );
    const widgetTitle = `${baseName
        .split("-")
        .map((word) => `${word.charAt(0).toUpperCase()}${word.slice(1)}`)
        .join(" ")} Widget`;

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
        icon: options.icon ?? "grid",
        baseName,
        baseClassName: baseNames.className,
        constantName: baseNames.constantName,
    });

    manifest[containerName] = `http://localhost:${port}/remoteEntry.js`;
    writeJson(tree, MANIFEST_PATH, manifest);
    addImplicitDependency(tree, `widgets-${widgetName}`);
    addCiProject(tree, `widgets-${widgetName}`);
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
