import { request as httpRequest } from "node:http";
import { CORS_HEADERS, respondText } from "./gateway-http.mjs";

export const WIDGETS_PATH_PREFIX = "/widgets/";

export function parseWidgetProxyTarget(pathname, search) {
    const remainder = pathname.slice(WIDGETS_PATH_PREFIX.length);
    const slashIndex = remainder.indexOf("/");
    const container = decodeURIComponent(
        slashIndex >= 0 ? remainder.slice(0, slashIndex) : remainder,
    );
    const assetPath = slashIndex >= 0 ? remainder.slice(slashIndex) : "/";
    return { container, targetPath: `${assetPath}${search}` };
}

export function proxyWidgetRequest(widget, req, res, targetPath) {
    const proxyRequest = httpRequest(
        {
            hostname: "127.0.0.1",
            port: widget.port,
            method: req.method,
            path: targetPath,
            headers: {
                ...req.headers,
                host: `localhost:${widget.port}`,
                origin: `http://localhost:${widget.port}`,
            },
        },
        (proxyResponse) => {
            res.writeHead(proxyResponse.statusCode ?? 502, {
                ...proxyResponse.headers,
                ...CORS_HEADERS,
            });
            proxyResponse.pipe(res);
        },
    );

    proxyRequest.on("error", (error) => {
        if (res.headersSent) {
            res.destroy(error);
            return;
        }
        respondText(
            res,
            502,
            `Widget "${widget.container}" is not available yet on port ${widget.port}: ${error.message}`,
        );
    });

    req.on("aborted", () => proxyRequest.destroy());
    req.pipe(proxyRequest);
}
