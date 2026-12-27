import { readFile } from "node:fs/promises";
import path from "node:path";
import {
    buildDevelopmentManifest,
    readWidgetInventory,
} from "../../local-widget-host/discovery/widget-discovery.mjs";
import {
    validateManifestCoverage,
    validateManifestEntries,
    validateManifestSync,
    validateWidgetPorts,
} from "../rules/manifest-port-rules.mjs";
import { FIXED_PORTS, PORTS, isReservedPort } from "../ports.mjs";
import {
    validateDesignSystemProject,
    validateShowcaseProject,
} from "../rules/project-config-rules.mjs";
import { validatePortRegistry } from "../rules/port-registry-rules.mjs";

async function readJson(filePath) {
    return JSON.parse(await readFile(filePath, "utf-8"));
}

export async function checkPorts(workspaceRoot) {
    const fixedEntries = Object.entries(FIXED_PORTS);
    const widgetRange = { start: PORTS.widgetStart, end: PORTS.widgetEnd };
    const issues = validatePortRegistry({ fixedEntries, widgetRange });

    const { widgets, errors: inventoryErrors } =
        readWidgetInventory(workspaceRoot);
    issues.push(...inventoryErrors);
    issues.push(...validateWidgetPorts(widgets, { widgetRange, isReservedPort }));

    const manifest = await readJson(
        path.join(
            workspaceRoot,
            "apps/showcase/public/module-federation.manifest.json",
        ),
    );
    issues.push(
        ...validateManifestEntries(manifest, widgets, {
            widgetRange,
            isReservedPort,
        }),
    );
    issues.push(...validateManifestCoverage(widgets, manifest));
    issues.push(
        ...validateManifestSync(manifest, buildDevelopmentManifest(widgets)),
    );

    const showcaseProject = await readJson(
        path.join(workspaceRoot, "apps/showcase/project.json"),
    );
    issues.push(...validateShowcaseProject(showcaseProject, PORTS));

    const designSystemProject = await readJson(
        path.join(workspaceRoot, "libs/design-system/ui/project.json"),
    );
    issues.push(...validateDesignSystemProject(designSystemProject, PORTS));

    return {
        issues,
        fixedCount: fixedEntries.length,
        widgetCount: widgets.length,
    };
}
