import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import {
    buildManifest,
    createGatewayHandlers,
    toWidgetSummary,
} from "./gateway-handlers.mjs";

const PUBLIC_ORIGIN = "http://localhost:4300";

function createResponse() {
    const response = {
        headersSent: false,
        status: null,
        headers: null,
        body: "",
        writeHead(status, headers) {
            response.headersSent = true;
            response.status = status;
            response.headers = headers;
        },
        end(chunk = "") {
            response.body += chunk;
        },
    };
    return response;
}

function createWidget(overrides = {}) {
    return {
        container: "widgets_a",
        project: "widgets-a",
        projectId: "example-project",
        domainId: "core",
        widgetGroupId: "examples",
        widgetGroupName: "Examples",
        directory: "a",
        path: "apps/widgets/core/examples/a",
        relativePath: "core/examples/a",
        widgetType: "a",
        port: 4201,
        layout: "grouped",
        ...overrides,
    };
}

function withRegistry(callback) {
    const root = mkdtempSync(path.join(os.tmpdir(), "widget-host-registry-"));
    try {
        callback(root);
    } finally {
        rmSync(root, { recursive: true, force: true });
    }
}

test("builds the manifest from available widgets only", () => {
    const manifest = buildManifest(
        [
            { container: "widgets_a", available: true },
            { container: "widgets_b", available: false },
            { container: "widgets_c", available: true },
        ],
        PUBLIC_ORIGIN,
    );
    assert.deepEqual(manifest, {
        widgets_a: `${PUBLIC_ORIGIN}/widgets/widgets_a/remoteEntry.js`,
        widgets_c: `${PUBLIC_ORIGIN}/widgets/widgets_c/remoteEntry.js`,
    });
});

test("selects and orders widget summary fields", () => {
    const summary = toWidgetSummary(
        createWidget({ available: true, ignored: "value" }),
        PUBLIC_ORIGIN,
    );
    assert.deepEqual(summary, {
        container: "widgets_a",
        project: "widgets-a",
        projectId: "example-project",
        domainId: "core",
        widgetGroupId: "examples",
        widgetGroupName: "Examples",
        directory: "a",
        path: "apps/widgets/core/examples/a",
        relativePath: "core/examples/a",
        widgetType: "a",
        remoteEntry: `${PUBLIC_ORIGIN}/widgets/widgets_a/remoteEntry.js`,
        devServerPort: 4201,
        available: true,
    });
    assert.deepEqual(Object.keys(summary), [
        "container",
        "project",
        "projectId",
        "domainId",
        "widgetGroupId",
        "widgetGroupName",
        "directory",
        "path",
        "relativePath",
        "widgetType",
        "remoteEntry",
        "devServerPort",
        "available",
    ]);
});

test("serves the manifest after refreshing widgets and probing availability", async () => {
    const order = [];
    const cached = [createWidget()];
    const handlers = createGatewayHandlers({
        refreshWidgets: async () => {
            order.push("refresh");
            return cached;
        },
        findWidget: () => undefined,
        registryRoot: os.tmpdir(),
        publicOrigin: PUBLIC_ORIGIN,
        mapAvailability: async (widgets) => {
            order.push("availability");
            return widgets.map((widget) => ({
                ...widget,
                available: true,
            }));
        },
    });
    const res = createResponse();
    await handlers.serveManifest({ res });
    assert.deepEqual(order, ["refresh", "availability"]);
    assert.equal(res.status, 200);
    assert.equal(
        res.headers["content-type"],
        "application/json; charset=utf-8",
    );
    assert.equal(res.headers["cache-control"], "no-store");
    assert.equal(res.headers["access-control-allow-origin"], "*");
    assert.equal(
        res.body,
        `${JSON.stringify(
            {
                widgets_a: `${PUBLIC_ORIGIN}/widgets/widgets_a/remoteEntry.js`,
            },
            null,
            4,
        )}\n`,
    );
});

test("serves gateway summary and widget inventory responses", async () => {
    const availability = async (widgets) =>
        widgets.map((widget) => ({ ...widget, available: true }));
    const handlers = createGatewayHandlers({
        refreshWidgets: async () => [createWidget()],
        findWidget: () => undefined,
        registryRoot: os.tmpdir(),
        publicOrigin: PUBLIC_ORIGIN,
        mapAvailability: availability,
    });

    const summaryRes = createResponse();
    await handlers.serveWidgetSummary({ res: summaryRes, pathname: "/" });
    assert.deepEqual(JSON.parse(summaryRes.body), {
        host: PUBLIC_ORIGIN,
        manifest: `${PUBLIC_ORIGIN}/module-federation.manifest.json`,
        widgets: [
            toWidgetSummary(
                { ...createWidget(), available: true },
                PUBLIC_ORIGIN,
            ),
        ],
    });
    assert.ok(summaryRes.body.endsWith("\n"));

    const inventoryRes = createResponse();
    await handlers.serveWidgetSummary({
        res: inventoryRes,
        pathname: "/widget-inventory.json",
    });
    assert.deepEqual(JSON.parse(inventoryRes.body), {
        widgets: [
            toWidgetSummary(
                { ...createWidget(), available: true },
                PUBLIC_ORIGIN,
            ),
        ],
    });
});

test("returns 404 when a release asset is missing", () => {
    const handlers = createGatewayHandlers({
        refreshWidgets: async () => [],
        findWidget: () => undefined,
        registryRoot: path.join(os.tmpdir(), "missing-widget-registry"),
        publicOrigin: PUBLIC_ORIGIN,
    });
    const res = createResponse();
    handlers.serveReleaseAsset({
        req: { method: "GET" },
        res,
        pathname: "/releases/widgets/project/widget/1.0.0/app.js",
    });
    assert.equal(res.status, 404);
    assert.equal(res.body, "Release asset not found.\n");
});

test("serves an immutable release asset with cache and CORS headers", () => {
    withRegistry((registryRoot) => {
        const assetDirectory = path.join(
            registryRoot,
            "widgets",
            "project",
            "widget",
            "1.0.0",
        );
        mkdirSync(assetDirectory, { recursive: true });
        writeFileSync(path.join(assetDirectory, "app.js"), "console.log(1);");

        const handlers = createGatewayHandlers({
            refreshWidgets: async () => [],
            findWidget: () => undefined,
            registryRoot,
            publicOrigin: PUBLIC_ORIGIN,
        });
        const res = createResponse();
        handlers.serveReleaseAsset({
            req: { method: "HEAD" },
            res,
            pathname: "/releases/widgets/project/widget/1.0.0/app.js",
        });
        assert.equal(res.status, 200);
        assert.equal(
            res.headers["content-type"],
            "text/javascript; charset=utf-8",
        );
        assert.equal(
            res.headers["cache-control"],
            "public, max-age=31536000, immutable",
        );
        assert.equal(res.headers["access-control-allow-origin"], "*");
        assert.equal(res.body, "");
    });
});

test("proxies known widget requests with the parsed target path", async () => {
    const widget = createWidget();
    const proxyCalls = [];
    let refreshed = false;
    const handlers = createGatewayHandlers({
        refreshWidgets: async () => {
            refreshed = true;
            return [widget];
        },
        findWidget: (container) =>
            container === widget.container ? widget : undefined,
        registryRoot: os.tmpdir(),
        publicOrigin: PUBLIC_ORIGIN,
        mapAvailability: async (widgets) => widgets,
        proxyRequest: (...args) => proxyCalls.push(args),
    });
    const req = { method: "GET" };
    const res = createResponse();
    await handlers.proxyWidget({
        req,
        res,
        pathname: "/widgets/widgets_a/remoteEntry.js",
        search: "?version=1",
    });
    assert.equal(refreshed, false);
    assert.deepEqual(proxyCalls, [
        [widget, req, res, "/remoteEntry.js?version=1"],
    ]);
});

test("refreshes widgets once when a widget container is unknown", async () => {
    const widget = createWidget();
    const proxyCalls = [];
    let widgetKnown = false;
    let refreshCalls = 0;
    const handlers = createGatewayHandlers({
        refreshWidgets: async () => {
            refreshCalls += 1;
            widgetKnown = true;
            return [widget];
        },
        findWidget: (container) =>
            widgetKnown && container === widget.container
                ? widget
                : undefined,
        registryRoot: os.tmpdir(),
        publicOrigin: PUBLIC_ORIGIN,
        mapAvailability: async (widgets) => widgets,
        proxyRequest: (...args) => proxyCalls.push(args),
    });
    const req = { method: "GET" };
    const res = createResponse();
    await handlers.proxyWidget({
        req,
        res,
        pathname: "/widgets/widgets_a/",
        search: "",
    });
    assert.equal(refreshCalls, 1);
    assert.deepEqual(proxyCalls, [[widget, req, res, "/"]]);
});

test("returns 404 when a widget container remains unknown after refresh", async () => {
    const proxyCalls = [];
    let refreshCalls = 0;
    const handlers = createGatewayHandlers({
        refreshWidgets: async () => {
            refreshCalls += 1;
            return [];
        },
        findWidget: () => undefined,
        registryRoot: os.tmpdir(),
        publicOrigin: PUBLIC_ORIGIN,
        mapAvailability: async (widgets) => widgets,
        proxyRequest: (...args) => proxyCalls.push(args),
    });
    const res = createResponse();
    await handlers.proxyWidget({
        req: { method: "GET" },
        res,
        pathname: "/widgets/missing",
        search: "",
    });
    assert.equal(refreshCalls, 1);
    assert.deepEqual(proxyCalls, []);
    assert.equal(res.status, 404);
    assert.equal(res.body, 'Unknown widget container "missing".\n');
});

test("rejects malformed encoded widget container names", async () => {
    const handlers = createGatewayHandlers({
        refreshWidgets: async () => [],
        findWidget: () => undefined,
        registryRoot: os.tmpdir(),
        publicOrigin: PUBLIC_ORIGIN,
    });
    await assert.rejects(
        handlers.proxyWidget({
            req: { method: "GET" },
            res: createResponse(),
            pathname: "/widgets/%E0%A4%A/remoteEntry.js",
            search: "",
        }),
        URIError,
    );
});
