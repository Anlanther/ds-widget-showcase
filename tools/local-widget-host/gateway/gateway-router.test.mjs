import assert from "node:assert/strict";
import test from "node:test";
import { CORS_HEADERS } from "./gateway-http.mjs";
import { createGatewayRouter } from "./gateway-router.mjs";

function createResponse() {
    const response = {
        headersSent: false,
        status: null,
        headers: null,
        body: "",
        destroyedWith: undefined,
        writeHead(status, headers) {
            response.headersSent = true;
            response.status = status;
            response.headers = headers;
        },
        end(chunk = "") {
            response.body += chunk;
        },
        destroy(error) {
            response.destroyedWith = error;
        },
    };
    return response;
}

function createHandlers(calls, overrides = {}) {
    const record = (name) => async (context) => {
        calls.push({ name, context });
    };
    return {
        serveManifest: record("manifest"),
        serveWidgetSummary: record("summary"),
        serveReleaseAsset: record("release"),
        proxyWidget: record("proxy"),
        ...overrides,
    };
}

test("dispatches requests through the ordered gateway route table", async () => {
    const calls = [];
    const publicOrigin = "http://localhost:4300";
    const handleRequest = createGatewayRouter({
        handlers: createHandlers(calls),
        publicOrigin,
    });
    const cases = [
        {
            url: "/module-federation.manifest.json?refresh=1",
            name: "manifest",
            pathname: "/module-federation.manifest.json",
            search: "?refresh=1",
        },
        { url: "/", name: "summary", pathname: "/", search: "" },
        { url: "/widgets", name: "summary", pathname: "/widgets", search: "" },
        {
            url: "/widgets/",
            name: "summary",
            pathname: "/widgets/",
            search: "",
        },
        {
            url: "/widget-inventory.json",
            name: "summary",
            pathname: "/widget-inventory.json",
            search: "",
        },
        {
            url: "/releases/widgets/project/widget/1.0.0/app.js",
            name: "release",
            pathname: "/releases/widgets/project/widget/1.0.0/app.js",
            search: "",
        },
        {
            url: "/widgets/widgets_a/remoteEntry.js?version=1",
            name: "proxy",
            pathname: "/widgets/widgets_a/remoteEntry.js",
            search: "?version=1",
        },
    ];

    for (const entry of cases) {
        const req = { method: "GET", url: entry.url };
        const res = createResponse();
        await handleRequest(req, res);
        const last = calls.at(-1);
        assert.equal(last.name, entry.name);
        assert.equal(last.context.req, req);
        assert.equal(last.context.res, res);
        assert.equal(last.context.pathname, entry.pathname);
        assert.equal(last.context.search, entry.search);
    }
});

test("treats a missing request URL as the summary root", async () => {
    const calls = [];
    const handleRequest = createGatewayRouter({
        handlers: createHandlers(calls),
        publicOrigin: "http://localhost:4300",
    });
    await handleRequest({ method: "GET", url: null }, createResponse());
    assert.equal(calls[0].name, "summary");
    assert.equal(calls[0].context.pathname, "/");
});

test("answers OPTIONS preflight requests without running handlers", async () => {
    const calls = [];
    const handleRequest = createGatewayRouter({
        handlers: createHandlers(calls),
        publicOrigin: "http://localhost:4300",
    });
    const res = createResponse();
    await handleRequest(
        { method: "OPTIONS", url: "/widgets/widgets_a/" },
        res,
    );
    assert.equal(res.status, 204);
    assert.deepEqual(res.headers, CORS_HEADERS);
    assert.equal(res.body, "");
    assert.deepEqual(calls, []);
});

test("returns the not found message for unknown paths", async () => {
    const calls = [];
    const handleRequest = createGatewayRouter({
        handlers: createHandlers(calls),
        publicOrigin: "http://localhost:4300",
    });
    const res = createResponse();
    await handleRequest({ method: "GET", url: "/unknown" }, res);
    assert.equal(res.status, 404);
    assert.equal(res.headers["content-type"], "text/plain; charset=utf-8");
    assert.equal(res.headers["access-control-allow-origin"], "*");
    assert.equal(
        res.body,
        "Not found. Use /module-federation.manifest.json, /widgets/<container>/, or /releases/.\n",
    );
    assert.deepEqual(calls, []);
});

test("maps handler errors to 500 responses", async () => {
    const publicOrigin = "http://localhost:4300";
    const errorHandler = createGatewayRouter({
        handlers: createHandlers([], {
            serveManifest: async () => {
                throw new Error("gateway exploded");
            },
        }),
        publicOrigin,
    });
    const errorRes = createResponse();
    await errorHandler(
        { method: "GET", url: "/module-federation.manifest.json" },
        errorRes,
    );
    assert.equal(errorRes.status, 500);
    assert.equal(errorRes.body, "gateway exploded\n");

    const nonErrorHandler = createGatewayRouter({
        handlers: createHandlers([], {
            serveManifest: async () => {
                throw "gateway exploded";
            },
        }),
        publicOrigin,
    });
    const nonErrorRes = createResponse();
    await nonErrorHandler(
        { method: "GET", url: "/module-federation.manifest.json" },
        nonErrorRes,
    );
    assert.equal(nonErrorRes.status, 500);
    assert.equal(nonErrorRes.body, "Local widget gateway request failed.\n");
});

test("destroys the response when an error occurs after headers are sent", async () => {
    const error = new Error("late failure");
    const handleRequest = createGatewayRouter({
        handlers: createHandlers([], {
            serveManifest: async ({ res }) => {
                res.writeHead(200, {});
                throw error;
            },
        }),
        publicOrigin: "http://localhost:4300",
    });
    const res = createResponse();
    await handleRequest(
        { method: "GET", url: "/module-federation.manifest.json" },
        res,
    );
    assert.equal(res.status, 200);
    assert.equal(res.destroyedWith, error);
    assert.equal(res.body, "");
});
