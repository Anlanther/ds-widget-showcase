export const CORS_HEADERS = {
    "access-control-allow-origin": "*",
    "access-control-allow-methods": "GET,HEAD,OPTIONS",
    "access-control-allow-headers": "*",
    "access-control-allow-private-network": "true",
};

export function respondJson(res, status, value, extraHeaders = {}) {
    res.writeHead(status, {
        "content-type": "application/json; charset=utf-8",
        "cache-control": "no-store",
        ...CORS_HEADERS,
        ...extraHeaders,
    });
    res.end(`${JSON.stringify(value, null, 4)}\n`);
}

export function respondText(res, status, message) {
    res.writeHead(status, {
        "content-type": "text/plain; charset=utf-8",
        ...CORS_HEADERS,
    });
    res.end(`${message}\n`);
}

export function respondPreflight(res) {
    res.writeHead(204, CORS_HEADERS);
    res.end();
}
