import { respondPreflight, respondText } from "./gateway-http.mjs";
import { RELEASES_PATH_PREFIX } from "./gateway-release-assets.mjs";
import { WIDGETS_PATH_PREFIX } from "./gateway-widget-proxy.mjs";

const SUMMARY_PATHS = new Set([
    "/",
    "/widgets",
    "/widgets/",
    "/widget-inventory.json",
]);

export function createGatewayRouter({ handlers, publicOrigin }) {
    const routes = [
        {
            matches: (pathname) =>
                pathname === "/module-federation.manifest.json",
            handle: handlers.serveManifest,
        },
        {
            matches: (pathname) => SUMMARY_PATHS.has(pathname),
            handle: handlers.serveWidgetSummary,
        },
        {
            matches: (pathname) => pathname.startsWith(RELEASES_PATH_PREFIX),
            handle: handlers.serveReleaseAsset,
        },
        {
            matches: (pathname) => pathname.startsWith(WIDGETS_PATH_PREFIX),
            handle: handlers.proxyWidget,
        },
    ];

    return async function handleRequest(req, res) {
        try {
            if (req.method === "OPTIONS") {
                respondPreflight(res);
                return;
            }

            const requestUrl = new URL(req.url ?? "/", publicOrigin);
            const { pathname } = requestUrl;
            const route = routes.find((candidate) =>
                candidate.matches(pathname),
            );
            if (!route) {
                respondText(
                    res,
                    404,
                    "Not found. Use /module-federation.manifest.json, /widgets/<container>/, or /releases/.",
                );
                return;
            }
            await route.handle({
                req,
                res,
                pathname,
                search: requestUrl.search,
            });
        } catch (error) {
            if (res.headersSent) {
                res.destroy(error);
                return;
            }
            respondText(
                res,
                500,
                error instanceof Error
                    ? error.message
                    : "Local widget gateway request failed.",
            );
        }
    };
}
