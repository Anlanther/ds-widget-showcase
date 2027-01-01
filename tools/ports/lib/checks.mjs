import { readFile } from "node:fs/promises";
import path from "node:path";
import {
    buildDevelopmentManifest,
    readWidgetInventory,
} from "../../local-widget-host/discovery/widget-discovery.mjs";
import {
    FIXED_PORTS,
    PORTS,
    isReservedPort,
    isWidgetPort,
} from "./ports.mjs";

function isValidPort(port) {
    return Number.isInteger(port) && port > 0 && port <= 65535;
}

function portFromUrl(value) {
    try {
        const port = Number(new URL(value).port);
        return Number.isInteger(port) ? port : NaN;
    } catch {
        return NaN;
    }
}

export function validatePortRegistry(fixedEntries) {
    const issues = [];
    const seen = new Map();
    for (const [name, port] of fixedEntries) {
        if (!isValidPort(port)) {
            issues.push(
                `Port registry entry "${name}" has invalid port "${port}" in tools/ports/ports.json.`,
            );
            continue;
        }
        if (seen.has(port)) {
            issues.push(
                `Port ${port} is assigned to both "${seen.get(port)}" and "${name}" in tools/ports/ports.json.`,
            );
        } else {
            seen.set(port, name);
        }
        if (port >= PORTS.widgetStart && port <= PORTS.widgetEnd) {
            issues.push(
                `Reserved port ${port} for "${name}" overlaps the widget port range ${PORTS.widgetStart}-${PORTS.widgetEnd}.`,
            );
        }
    }
    if (
        !isValidPort(PORTS.widgetStart) ||
        !isValidPort(PORTS.widgetEnd) ||
        PORTS.widgetStart > PORTS.widgetEnd
    ) {
        issues.push(
            `Widget port range ${PORTS.widgetStart}-${PORTS.widgetEnd} is invalid in tools/ports/ports.json.`,
        );
    }
    return issues;
}

export function validateWidgetPorts(widgets) {
    const issues = [];
    for (const widget of widgets) {
        if (!isValidPort(widget.port)) {
            issues.push(
                `Widget "${widget.project}" has invalid dev server port "${widget.port}".`,
            );
        } else if (!isWidgetPort(widget.port)) {
            issues.push(
                `Widget "${widget.project}" uses port ${widget.port}, outside the widget port range ${PORTS.widgetStart}-${PORTS.widgetEnd}.`,
            );
        } else if (isReservedPort(widget.port)) {
            issues.push(
                `Widget "${widget.project}" uses reserved port ${widget.port}.`,
            );
        }
    }
    return issues;
}

export function validateManifestSync(manifest, expectedManifest) {
    const inSync =
        Object.keys(manifest).length === Object.keys(expectedManifest).length &&
        Object.entries(expectedManifest).every(
            ([container, url]) => manifest[container] === url,
        );
    if (inSync) {
        return [];
    }
    return [
        'apps/showcase/public/module-federation.manifest.json is out of sync with the widget inventory. Run "npx nx run local-widget-host:sync-manifest".',
    ];
}

export function validateShowcaseProject(showcaseProject) {
    const issues = [];
    const staticPort = showcaseProject.targets?.["serve-static"]?.options?.port;
    if (staticPort !== PORTS.showcase) {
        issues.push(
            `apps/showcase/project.json serve-static port ${staticPort} must match the showcase port ${PORTS.showcase}.`,
        );
    }
    const localEnv = showcaseProject.targets?.local?.options?.env ?? {};
    const localWidgetHostPort = portFromUrl(
        localEnv["SHOWCASE_LOCAL_WIDGET_SERVER"],
    );
    if (localWidgetHostPort !== PORTS.localWidgetHost) {
        issues.push(
            `apps/showcase/project.json SHOWCASE_LOCAL_WIDGET_SERVER port ${localWidgetHostPort} must match the local widget host port ${PORTS.localWidgetHost}.`,
        );
    }
    const localBackendPort = portFromUrl(localEnv["SHOWCASE_LOCAL_BACKEND"]);
    if (localBackendPort !== PORTS.localBackend) {
        issues.push(
            `apps/showcase/project.json SHOWCASE_LOCAL_BACKEND port ${localBackendPort} must match the local backend port ${PORTS.localBackend}.`,
        );
    }
    return issues;
}

export function validateDesignSystemProject(designSystemProject) {
    const storybookPort = designSystemProject.targets?.storybook?.options?.port;
    if (storybookPort !== PORTS.storybook) {
        return [
            `libs/design-system/ui/project.json storybook port ${storybookPort} must match the storybook port ${PORTS.storybook}.`,
        ];
    }
    return [];
}

async function readJson(filePath) {
    return JSON.parse(await readFile(filePath, "utf-8"));
}

export async function checkPorts(workspaceRoot) {
    const fixedEntries = Object.entries(FIXED_PORTS);
    const issues = validatePortRegistry(fixedEntries);

    const { widgets, errors: inventoryErrors } =
        readWidgetInventory(workspaceRoot);
    issues.push(...inventoryErrors, ...validateWidgetPorts(widgets));

    const manifest = await readJson(
        path.join(
            workspaceRoot,
            "apps/showcase/public/module-federation.manifest.json",
        ),
    );
    issues.push(
        ...validateManifestSync(manifest, buildDevelopmentManifest(widgets)),
    );

    issues.push(
        ...validateShowcaseProject(
            await readJson(
                path.join(workspaceRoot, "apps/showcase/project.json"),
            ),
        ),
    );
    issues.push(
        ...validateDesignSystemProject(
            await readJson(
                path.join(workspaceRoot, "libs/design-system/ui/project.json"),
            ),
        ),
    );

    return {
        issues,
        fixedCount: fixedEntries.length,
        widgetCount: widgets.length,
    };
}
