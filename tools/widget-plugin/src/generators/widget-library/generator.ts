import { Tree, generateFiles, names, updateJson } from "@nx/devkit";
import * as path from "path";

interface WidgetLibraryGeneratorSchema {
    readonly name: string;
}

const KEBAB_CASE = /^[a-z0-9]+(-[a-z0-9]+)*$/;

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

    const libraryPath = `libs/widgets/${widgetName}`;
    if (tree.exists(libraryPath)) {
        throw new Error(`Widget library ${libraryPath} already exists.`);
    }

    const baseName = widgetName.replace(/-widget$/, "");
    const baseNames = names(baseName);
    const widgetNames = names(widgetName);

    generateFiles(tree, path.join(__dirname, "files"), libraryPath, {
        widgetName,
        widgetClassName: widgetNames.className,
        baseName,
        baseClassName: baseNames.className,
        constantName: baseNames.constantName,
    });

    updateJson(tree, "tsconfig.base.json", (json) => {
        json.compilerOptions ??= {};
        json.compilerOptions.paths ??= {};
        json.compilerOptions.paths[`@widgets/${widgetName}`] = [
            `./${libraryPath}/src/index.ts`,
        ];
        return json;
    });

    updateCiProjects(tree, widgetName);
}

function updateCiProjects(tree: Tree, widgetName: string): void {
    const ciPath = ".github/workflows/ci.yml";
    if (!tree.exists(ciPath)) {
        return;
    }

    const project = `widgets-${widgetName}`;
    const content = tree.read(ciPath, "utf-8") ?? "";
    if (content.includes(project)) {
        return;
    }

    const updated = content.replace(
        /(widgets-token-preview-widget)(,showcase)/g,
        `$1,${project}$2`,
    );
    tree.write(ciPath, updated);
}
