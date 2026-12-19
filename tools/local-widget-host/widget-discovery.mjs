import { existsSync } from "node:fs";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const workspaceRoot = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    "../..",
);

export async function discoverWidgets() {
    const widgetsRoot = path.join(workspaceRoot, "apps/widgets");
    if (!existsSync(widgetsRoot)) {
        return [];
    }

    const entries = await readdir(widgetsRoot, { withFileTypes: true });
    const widgets = [];

    for (const entry of entries
        .filter((candidate) => candidate.isDirectory())
        .sort((first, second) => first.name.localeCompare(second.name))) {
        const widgetDirectory = path.join(widgetsRoot, entry.name);
        const projectPath = path.join(widgetDirectory, "project.json");
        const federationConfigPath = path.join(
            widgetDirectory,
            "module-federation.config.ts",
        );
        const rspackConfigPath = path.join(widgetDirectory, "rspack.config.ts");

        if (
            !existsSync(projectPath) ||
            !existsSync(federationConfigPath) ||
            !existsSync(rspackConfigPath)
        ) {
            continue;
        }

        const project = JSON.parse(await readFile(projectPath, "utf-8"));
        const federationConfig = await readFile(federationConfigPath, "utf-8");
        const rspackConfig = await readFile(rspackConfigPath, "utf-8");
        const container = federationConfig.match(
            /\bname:\s*["']([^"']+)["']/,
        )?.[1];
        const port = Number(
            rspackConfig.match(
                /devServer\s*:\s*\{[\s\S]*?\bport\s*:\s*(\d+)/,
            )?.[1],
        );

        if (
            !container ||
            !Number.isInteger(port) ||
            port <= 0 ||
            port > 65535
        ) {
            console.warn(
                `[local-widget-host] Skipping apps/widgets/${entry.name}: could not read its module federation container name or devServer port.`,
            );
            continue;
        }

        widgets.push({
            directory: entry.name,
            project:
                typeof project.name === "string"
                    ? project.name
                    : `widgets-${entry.name}`,
            container,
            port,
        });
    }

    return widgets;
}
