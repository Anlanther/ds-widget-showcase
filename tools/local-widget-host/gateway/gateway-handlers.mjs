import { respondJson, respondText } from "./gateway-http.mjs";
import {
    resolveReleaseFile,
    serveReleaseFile,
} from "./gateway-release-assets.mjs";
import { mapWidgetAvailability } from "./gateway-widget-availability.mjs";
import {
    parseWidgetProxyTarget,
    proxyWidgetRequest,
} from "./gateway-widget-proxy.mjs";

const INVENTORY_PATH = "/widget-inventory.json";

export function buildManifest(availability, publicOrigin) {
    return Object.fromEntries(
        availability
            .filter((widget) => widget.available)
            .map((widget) => [
                widget.container,
                `${publicOrigin}/widgets/${widget.container}/remoteEntry.js`,
            ]),
    );
}

export function toWidgetSummary(widget, publicOrigin) {
    return {
        container: widget.container,
        project: widget.project,
        projectId: widget.projectId,
        domainId: widget.domainId,
        widgetGroupId: widget.widgetGroupId,
        widgetGroupName: widget.widgetGroupName,
        directory: widget.directory,
        path: widget.path,
        relativePath: widget.relativePath,
        widgetType: widget.widgetType,
        remoteEntry: `${publicOrigin}/widgets/${widget.container}/remoteEntry.js`,
        devServerPort: widget.port,
        available: widget.available,
    };
}

export function createGatewayHandlers({
    refreshWidgets,
    findWidget,
    registryRoot,
    publicOrigin,
    mapAvailability = mapWidgetAvailability,
    proxyRequest = proxyWidgetRequest,
}) {
    async function currentAvailableWidgets() {
        return mapAvailability(await refreshWidgets());
    }

    async function serveManifest({ res }) {
        const availability = await currentAvailableWidgets();
        respondJson(res, 200, buildManifest(availability, publicOrigin));
    }

    async function serveWidgetSummary({ res, pathname }) {
        const availability = await currentAvailableWidgets();
        const widgets = availability.map((widget) =>
            toWidgetSummary(widget, publicOrigin),
        );
        if (pathname === INVENTORY_PATH) {
            respondJson(res, 200, { widgets });
            return;
        }
        respondJson(res, 200, {
            host: publicOrigin,
            manifest: `${publicOrigin}/module-federation.manifest.json`,
            widgets,
        });
    }

    function serveReleaseAsset({ req, res, pathname }) {
        const filePath = resolveReleaseFile(registryRoot, pathname);
        if (!filePath) {
            respondText(res, 404, "Release asset not found.");
            return;
        }
        serveReleaseFile(req, res, filePath, pathname);
    }

    async function proxyWidget({ req, res, pathname, search }) {
        const { container, targetPath } = parseWidgetProxyTarget(
            pathname,
            search,
        );
        let widget = findWidget(container);
        if (!widget) {
            await refreshWidgets();
            widget = findWidget(container);
        }
        if (!widget) {
            respondText(res, 404, `Unknown widget container "${container}".`);
            return;
        }
        proxyRequest(widget, req, res, targetPath);
    }

    return {
        serveManifest,
        serveWidgetSummary,
        serveReleaseAsset,
        proxyWidget,
    };
}
