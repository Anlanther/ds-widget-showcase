import { PORTS } from "../ports/lib/ports.mjs";
import { createGateway } from "./gateway/gateway-server.mjs";
import { discoverWidgets } from "./discovery/widget-discovery.mjs";

export function resolveGatewayPort(argv, environment) {
    const portArgument = argv.find((argument) =>
        argument.startsWith("--port="),
    );
    const raw = portArgument
        ? portArgument.slice("--port=".length)
        : (environment["LOCAL_WIDGET_HOST_PORT"] ??
          String(PORTS.localWidgetHost));
    const port = Number(raw);
    if (!Number.isInteger(port) || port <= 0 || port > 65535) {
        throw new Error(`Invalid local widget host port "${raw}".`);
    }
    return port;
}

function listen(server, port) {
    return new Promise((resolve, reject) => {
        server.once("error", reject);
        server.listen(port, "0.0.0.0", () => {
            server.off("error", reject);
            resolve();
        });
    });
}

async function startLocalWidgetHost() {
    const port = resolveGatewayPort(process.argv, process.env);
    const publicOrigin =
        process.env["LOCAL_WIDGET_HOST_PUBLIC_ORIGIN"] ??
        `http://localhost:${port}`;
    const widgets = discoverWidgets();
    const server = createGateway(widgets, publicOrigin);

    await listen(server, port);

    console.log(
        `[local-widget-host] Local widget gateway listening at ${publicOrigin}`,
    );
    console.log(
        `[local-widget-host] Manifest: ${publicOrigin}/module-federation.manifest.json`,
    );
    console.log(
        `[local-widget-host] Discovered ${widgets.length} widget remote${widgets.length === 1 ? "" : "s"}:`,
    );
    for (const widget of widgets) {
        console.log(
            `  - ${widget.container} -> ${publicOrigin}/widgets/${widget.container}/remoteEntry.js (dev server :${widget.port})`,
        );
    }
    console.log(
        "[local-widget-host] Start widget dev servers separately with: npx nx run local-widget-host:serve-widgets --widgets=<names>",
    );
    console.log(
        "[local-widget-host] The manifest refreshes on request and includes only widgets with a reachable dev server.",
    );
}

if (import.meta.main) {
    await startLocalWidgetHost();
}
