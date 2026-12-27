import assert from "node:assert/strict";
import { createServer } from "node:http";
import { Readable, Writable } from "node:stream";
import test from "node:test";
import {
    parseWidgetProxyTarget,
    proxyWidgetRequest,
} from "./gateway-widget-proxy.mjs";

function reserveClosedPort() {
    return new Promise((resolve, reject) => {
        const server = createServer();
        server.once("error", reject);
        server.listen(0, "127.0.0.1", () => {
            const { port } = server.address();
            server.close((error) => (error ? reject(error) : resolve(port)));
        });
    });
}

function createResponse() {
    return {
        headersSent: false,
        status: null,
        headers: null,
        body: "",
        destroyedWith: undefined,
        writeHead(status, headers) {
            this.headersSent = true;
            this.status = status;
            this.headers = headers;
        },
        end(chunk = "") {
            this.body += chunk;
            if (this.onEnd) {
                this.onEnd();
            }
        },
        destroy(error) {
            this.destroyedWith = error;
            if (this.onDestroy) {
                this.onDestroy(error);
            }
        },
    };
}

test("parses widget containers and asset paths from proxy requests", () => {
    assert.deepEqual(
        parseWidgetProxyTarget("/widgets/widgets_a/remoteEntry.js", "?v=1"),
        {
            container: "widgets_a",
            targetPath: "/remoteEntry.js?v=1",
        },
    );
    assert.deepEqual(parseWidgetProxyTarget("/widgets/widgets_a", ""), {
        container: "widgets_a",
        targetPath: "/",
    });
    assert.deepEqual(parseWidgetProxyTarget("/widgets/widgets_a/", "?x=1"), {
        container: "widgets_a",
        targetPath: "/?x=1",
    });
    assert.deepEqual(
        parseWidgetProxyTarget("/widgets/core%2Ffoo/main.js", ""),
        {
            container: "core/foo",
            targetPath: "/main.js",
        },
    );
    assert.throws(
        () => parseWidgetProxyTarget("/widgets/%E0%A4%A/main.js", ""),
        URIError,
    );
});

test("forwards widget requests to the dev server with rewritten origin headers", async () => {
    let received;
    const target = createServer((request, response) => {
        received = {
            url: request.url,
            method: request.method,
            host: request.headers.host,
            origin: request.headers.origin,
            custom: request.headers["x-test"],
        };
        response.writeHead(201, {
            "content-type": "text/plain",
            "x-target": "yes",
        });
        response.end("proxied");
    });
    await new Promise((resolve) => target.listen(0, "127.0.0.1", resolve));
    const port = target.address().port;
    const req = Readable.from([]);
    req.method = "POST";
    req.headers = {
        "x-test": "1",
        host: "localhost:4300",
        origin: "http://localhost:4300",
    };
    const chunks = [];
    let status = null;
    let headers = null;
    const res = new Writable({
        write(chunk, _encoding, callback) {
            chunks.push(chunk);
            callback();
        },
    });
    res.writeHead = (nextStatus, nextHeaders) => {
        status = nextStatus;
        headers = nextHeaders;
    };

    try {
        await new Promise((resolve, reject) => {
            res.on("finish", resolve);
            res.on("error", reject);
            proxyWidgetRequest(
                { container: "widgets_a", port },
                req,
                res,
                "/remoteEntry.js?version=1",
            );
        });
    } finally {
        await new Promise((resolve) => target.close(resolve));
    }

    assert.deepEqual(received, {
        url: "/remoteEntry.js?version=1",
        method: "POST",
        host: `localhost:${port}`,
        origin: `http://localhost:${port}`,
        custom: "1",
    });
    assert.equal(status, 201);
    assert.equal(headers["content-type"], "text/plain");
    assert.equal(headers["x-target"], "yes");
    assert.equal(headers["access-control-allow-origin"], "*");
    assert.equal(Buffer.concat(chunks).toString("utf8"), "proxied");
});

test("returns 502 when the widget dev server is unavailable", async () => {
    const port = await reserveClosedPort();
    const req = Readable.from([]);
    req.method = "GET";
    req.headers = {};
    const res = createResponse();
    const ended = new Promise((resolve) => {
        res.onEnd = resolve;
    });
    proxyWidgetRequest(
        { container: "widgets_missing", port },
        req,
        res,
        "/",
    );
    await ended;
    assert.equal(res.status, 502);
    assert.equal(res.headers["content-type"], "text/plain; charset=utf-8");
    assert.match(
        res.body,
        new RegExp(
            `^Widget "widgets_missing" is not available yet on port ${port}: .+\\n$`,
        ),
    );
});

test("destroys the response when proxying fails after headers are sent", async () => {
    const port = await reserveClosedPort();
    const req = Readable.from([]);
    req.method = "GET";
    req.headers = {};
    const res = createResponse();
    res.headersSent = true;
    const destroyed = new Promise((resolve) => {
        res.onDestroy = resolve;
    });
    proxyWidgetRequest(
        { container: "widgets_missing", port },
        req,
        res,
        "/",
    );
    const error = await destroyed;
    assert.ok(error instanceof Error);
});
