import { isPortInRange, isValidPort, portFromUrl } from "./port-registry-rules.mjs";

export function validateWidgetPorts(widgets, { widgetRange, isReservedPort }) {
    const issues = [];
    const widgetPorts = new Map();
    for (const widget of widgets) {
        if (!isValidPort(widget.port)) {
            issues.push(
                `Widget "${widget.project}" has invalid dev server port "${widget.port}".`,
            );
            continue;
        }
        if (!isPortInRange(widget.port, widgetRange)) {
            issues.push(
                `Widget "${widget.project}" uses port ${widget.port}, outside the widget port range ${widgetRange.start}-${widgetRange.end}.`,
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
    return issues;
}

export function validateManifestEntries(
    manifest,
    widgets,
    { widgetRange, isReservedPort },
) {
    const issues = [];
    const manifestPorts = new Map();
    for (const [container, url] of Object.entries(manifest)) {
        const port = portFromUrl(url);
        if (!isValidPort(port)) {
            issues.push(
                `Manifest entry "${container}" has an invalid localhost port in "${url}".`,
            );
            continue;
        }
        if (!isPortInRange(port, widgetRange)) {
            issues.push(
                `Manifest entry "${container}" uses port ${port}, outside the widget port range ${widgetRange.start}-${widgetRange.end}.`,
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
    return issues;
}

export function validateManifestCoverage(widgets, manifest) {
    const issues = [];
    for (const widget of widgets) {
        if (!Object.hasOwn(manifest, widget.container)) {
            issues.push(
                `Widget "${widget.project}" (${widget.container}) is missing from apps/showcase/public/module-federation.manifest.json.`,
            );
        }
    }
    return issues;
}

export function validateManifestSync(manifest, expectedManifest) {
    const manifestInSync =
        Object.keys(manifest).length === Object.keys(expectedManifest).length &&
        Object.entries(expectedManifest).every(
            ([container, url]) => manifest[container] === url,
        );
    if (manifestInSync) {
        return [];
    }
    return [
        'apps/showcase/public/module-federation.manifest.json is out of sync with the widget inventory. Run "npx nx run local-widget-host:sync-manifest".',
    ];
}
