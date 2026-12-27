import assert from "node:assert/strict";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { createGateway } from "./gateway-server.mjs";

const PUBLIC_ORIGIN = "http://localhost:4300";
const REGISTRY_ROOT = path.join(os.tmpdir(), "missing-widget-host-registry");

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

test("refreshes discovered widgets once for concurrent requests", async () => {
    let discoverCalls = 0;
    let releaseDiscover;
    const discoverGate = new Promise((resolve) => {
        releaseDiscover = resolve;
    });
    const server = createGateway([], PUBLIC_ORIGIN, {
        registryRoot: REGISTRY_ROOT,
        discover: async () => {
            discoverCalls += 1;
            await discoverGate;
            return [];
        },
    });
    const handleRequest = server.listeners("request")[0];

    const first = handleRequest(
        { method: "GET", url: "/module-federation.manifest.json" },
        createResponse(),
    );
    const second = handleRequest(
        { method: "GET", url: "/widgets" },
        createResponse(),
    );
    releaseDiscover();
    await Promise.all([first, second]);
    assert.equal(discoverCalls, 1);

    await handleRequest(
        { method: "GET", url: "/widgets" },
        createResponse(),
    );
    assert.equal(discoverCalls, 2);
});

test("resets the refresh after a discovery failure and serves later requests", async () => {
    let discoverCalls = 0;
    const server = createGateway([], PUBLIC_ORIGIN, {
        registryRoot: REGISTRY_ROOT,
        discover: async () => {
            discoverCalls += 1;
            if (discoverCalls === 1) {
                throw new Error("inventory exploded");
            }
            return [];
        },
    });
    const handleRequest = server.listeners("request")[0];

    const failedRes = createResponse();
    await handleRequest(
        { method: "GET", url: "/widgets" },
        failedRes,
    );
    assert.equal(failedRes.status, 500);
    assert.equal(failedRes.body, "inventory exploded\n");

    const recoveredRes = createResponse();
    await handleRequest(
        { method: "GET", url: "/widgets" },
        recoveredRes,
    );
    assert.equal(discoverCalls, 2);
    assert.equal(recoveredRes.status, 200);
    assert.deepEqual(JSON.parse(recoveredRes.body), {
        host: PUBLIC_ORIGIN,
        manifest: `${PUBLIC_ORIGIN}/module-federation.manifest.json`,
        widgets: [],
    });
});
