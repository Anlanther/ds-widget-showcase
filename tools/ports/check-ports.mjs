import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { FIXED_PORTS, PORTS, isReservedPort, isWidgetPort } from "./ports.mjs";
import {
    buildDevelopmentManifest,
    readWidgetInventory,
    workspaceRoot,
} from "../local-widget-host/widget-discovery.mjs";

const DEV_CONTAINER_PATH = path.join(
    workspaceRoot,
    ".devcontainer",
    "devcontainer.json",
);
const MANIFEST_PATH = path.join(
    workspaceRoot,
    "apps/showcase/public/module-federation.manifest.json",
);
const SHOWCASE_PROJECT_PATH = path.join(
    workspaceRoot,
    "apps/showcase/project.json",
);
const DESIGN_SYSTEM_PROJECT_PATH = path.join(
    workspaceRoot,
    "libs/design-system/ui/project.json",
);

const fix = process.argv.includes("--fix");
const issues = [];

async function readJson(filePath) {
    return JSON.parse(await readFile(filePath, "utf-8"));
}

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

function parseForwardedPort(entry) {
    if (typeof entry === "number") {
        return entry;
    }
    if (typeof entry === "string") {
        const trimmed = entry.trim();
        if (/^\d+$/.test(trimmed)) {
            return Number(trimmed);
        }
        const match = trimmed.match(/:(\d+)$/);
        if (match) {
            return Number(match[1]);
        }
    }
    return NaN;
}

function reportDuplicatePorts(entries) {
    const seen = new Map();
    for (const [name, port] of entries) {
        if (!seen.has(port)) {
            seen.set(port, name);
            continue;
        }
        issues.push(
            `Port ${port} is assigned to both "${seen.get(port)}" and "${name}" in tools/ports/ports.json.`,
        );
    }
}

const fixedEntries = Object.entries(FIXED_PORTS);

for (const [name, port] of fixedEntries) {
    if (!isValidPort(port)) {
        issues.push(
            `Port registry entry "${name}" has invalid port "${port}" in tools/ports/ports.json.`,
        );
    }
}
reportDuplicatePorts(fixedEntries);

if (
    !isValidPort(PORTS.widgetStart) ||
    !isValidPort(PORTS.widgetEnd) ||
    PORTS.widgetStart > PORTS.widgetEnd
) {
    issues.push(
        `Widget port range ${PORTS.widgetStart}-${PORTS.widgetEnd} is invalid in tools/ports/ports.json.`,
    );
}
for (const [name, port] of fixedEntries) {
    if (isWidgetPort(port)) {
        issues.push(
            `Reserved port ${port} for "${name}" overlaps the widget port range ${PORTS.widgetStart}-${PORTS.widgetEnd}.`,
        );
    }
}

const { widgets, errors: inventoryErrors } = readWidgetInventory();
issues.push(...inventoryErrors);
const widgetPorts = new Map();
for (const widget of widgets) {
    if (!isValidPort(widget.port)) {
        issues.push(
            `Widget "${widget.project}" has invalid dev server port "${widget.port}".`,
        );
        continue;
    }
    if (!isWidgetPort(widget.port)) {
        issues.push(
            `Widget "${widget.project}" uses port ${widget.port}, outside the widget port range ${PORTS.widgetStart}-${PORTS.widgetEnd}.`,
        );
    }
    if (isReservedPort(widget.port)) {
        issues.push(
            `Widget "${widget.project}" uses reserved port ${widget.port}.`,
        );
    }
    if (widgetPorts.has(widget.port)) {
        issues.push(
            `Widgets "${widgetPorts.get(widget.port).project}" and "${widget.project}" both use port ${widget.port}.`,
        );
    } else {
        widgetPorts.set(widget.port, widget);
    }
}

const manifest = await readJson(MANIFEST_PATH);
const manifestPorts = new Map();
for (const [container, url] of Object.entries(manifest)) {
    const port = portFromUrl(url);
    if (!isValidPort(port)) {
        issues.push(
            `Manifest entry "${container}" has an invalid localhost port in "${url}".`,
        );
        continue;
    }
    if (!isWidgetPort(port)) {
        issues.push(
            `Manifest entry "${container}" uses port ${port}, outside the widget port range ${PORTS.widgetStart}-${PORTS.widgetEnd}.`,
        );
    }
    if (isReservedPort(port)) {
        issues.push(
            `Manifest entry "${container}" uses reserved port ${port}.`,
        );
    }
    if (manifestPorts.has(port)) {
        issues.push(
            `Manifest entries "${manifestPorts.get(port)}" and "${container}" both use port ${port}.`,
        );
    } else {
        manifestPorts.set(port, container);
    }

    const widget = widgets.find(
        (candidate) => candidate.container === container,
    );
    if (!widget) {
        issues.push(
            `Manifest entry "${container}" has no matching widget under apps/widgets.`,
        );
    } else if (widget.port !== port) {
        issues.push(
            `Manifest entry "${container}" uses port ${port}, but its rspack.config.ts devServer port is ${widget.port}.`,
        );
    }
}

for (const widget of widgets) {
    if (!Object.hasOwn(manifest, widget.container)) {
        issues.push(
            `Widget "${widget.project}" (${widget.container}) is missing from apps/showcase/public/module-federation.manifest.json.`,
        );
    }
}

const expectedManifest = buildDevelopmentManifest(widgets);
const manifestInSync =
    Object.keys(manifest).length === Object.keys(expectedManifest).length &&
    Object.entries(expectedManifest).every(
        ([container, url]) => manifest[container] === url,
    );
if (!manifestInSync) {
    issues.push(
        'apps/showcase/public/module-federation.manifest.json is out of sync with the widget inventory. Run "npx nx run local-widget-host:sync-manifest".',
    );
}

const showcaseProject = await readJson(SHOWCASE_PROJECT_PATH);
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

const designSystemProject = await readJson(DESIGN_SYSTEM_PROJECT_PATH);
const storybookPort = designSystemProject.targets?.storybook?.options?.port;
if (storybookPort !== PORTS.storybook) {
    issues.push(
        `libs/design-system/ui/project.json storybook port ${storybookPort} must match the storybook port ${PORTS.storybook}.`,
    );
}

const devContainer = await readJson(DEV_CONTAINER_PATH);
const forwarded = Array.isArray(devContainer.forwardPorts)
    ? [...devContainer.forwardPorts]
    : [];
const forwardedPorts = new Set(
    forwarded.map(parseForwardedPort).filter((port) => Number.isFinite(port)),
);
const requiredPorts = new Map(fixedEntries);

if (fix) {
    let changed = !Array.isArray(devContainer.forwardPorts);
    for (const [name, port] of requiredPorts) {
        if (!forwardedPorts.has(port)) {
            forwarded.push(port);
            forwardedPorts.add(port);
            changed = true;
            console.log(
                `[ports] Added ${port} (${name}) to .devcontainer/devcontainer.json forwardPorts.`,
            );
        }
    }
    if (changed) {
        devContainer.forwardPorts = forwarded.sort((first, second) => {
            const firstPort = parseForwardedPort(first);
            const secondPort = parseForwardedPort(second);
            if (Number.isFinite(firstPort) && Number.isFinite(secondPort)) {
                return firstPort - secondPort;
            }
            return String(first).localeCompare(String(second));
        });
        await writeFile(
            DEV_CONTAINER_PATH,
            `${JSON.stringify(devContainer, null, 4)}\n`,
        );
    }
}

for (const [name, port] of requiredPorts) {
    if (!forwardedPorts.has(port)) {
        issues.push(
            `.devcontainer/devcontainer.json must forward port ${port} (${name}). Run "npx nx run ports:sync-devcontainer".`,
        );
    }
}

if (issues.length > 0) {
    console.error("[ports] Port registry check failed:");
    for (const issue of issues) {
        console.error(`  - ${issue}`);
    }
    process.exit(1);
}

console.log(
    `[ports] Port registry is consistent: ${fixedEntries.length} reserved ports, ${widgets.length} widget remote${widgets.length === 1 ? "" : "s"}.`,
);
