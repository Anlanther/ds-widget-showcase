import { createServer } from "node:http";
import { resolveRegistryRoot } from "../../releases/publishing/registry-assets.mjs";
import { createGatewayHandlers } from "./gateway-handlers.mjs";
import { createGatewayRouter } from "./gateway-router.mjs";
import { discoverWidgets, workspaceRoot } from "../discovery/widget-discovery.mjs";

export function createGateway(
    initialWidgets,
    publicOrigin,
    {
        discover = discoverWidgets,
        registryRoot = resolveRegistryRoot(workspaceRoot),
    } = {},
) {
    let widgets = initialWidgets;
    let refreshPromise = null;

    function refreshWidgets() {
        if (!refreshPromise) {
            refreshPromise = Promise.resolve()
                .then(() => discover())
                .then((nextWidgets) => {
                    widgets = nextWidgets;
                    return nextWidgets;
                })
                .finally(() => {
                    refreshPromise = null;
                });
        }
        return refreshPromise;
    }

    function findWidget(container) {
        return widgets.find((widget) => widget.container === container);
    }

    const handlers = createGatewayHandlers({
        refreshWidgets,
        findWidget,
        registryRoot,
        publicOrigin,
    });
    const handleRequest = createGatewayRouter({ handlers, publicOrigin });
    return createServer(handleRequest);
}
