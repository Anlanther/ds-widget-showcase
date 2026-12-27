import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { Writable } from "node:stream";
import test from "node:test";
import {
    releaseCacheControl,
    releaseContentType,
    resolveReleaseFile,
    serveReleaseFile,
} from "./gateway-release-assets.mjs";

async function withRegistry(callback) {
    const root = mkdtempSync(path.join(os.tmpdir(), "widget-host-release-"));
    try {
        await callback(root);
    } finally {
        rmSync(root, { recursive: true, force: true });
    }
}

test("resolves existing release files inside the registry root", async () => {
    await withRegistry((registryRoot) => {
        const assetDirectory = path.join(
            registryRoot,
            "widgets",
            "project",
            "widget",
            "1.0.0",
        );
        mkdirSync(assetDirectory, { recursive: true });
        const filePath = path.join(assetDirectory, "app.js");
        writeFileSync(filePath, "console.log(1);");

        assert.equal(
            resolveReleaseFile(
                registryRoot,
                "/releases/widgets/project/widget/1.0.0/app.js",
            ),
            filePath,
        );
        assert.equal(
            resolveReleaseFile(
                registryRoot,
                "/releases//widgets/project/widget/1.0.0/app.js",
            ),
            filePath,
        );
    });
});

test("rejects missing, directory, malformed and escaping release paths", async () => {
    await withRegistry((registryRoot) => {
        mkdirSync(path.join(registryRoot, "widgets"), { recursive: true });
        for (const requestPath of [
            "/releases/",
            "/releases/widgets",
            "/releases/missing.js",
            "/releases/../outside.txt",
            "/releases/%2e%2e/outside.txt",
            "/releases/%E0%A4%A/app.js",
        ]) {
            assert.equal(
                resolveReleaseFile(registryRoot, requestPath),
                null,
                requestPath,
            );
        }
    });
});

test("maps release file extensions to content types", () => {
    assert.equal(
        releaseContentType("asset.js"),
        "text/javascript; charset=utf-8",
    );
    assert.equal(releaseContentType("asset.CSS"), "text/css; charset=utf-8");
    assert.equal(releaseContentType("font.woff2"), "font/woff2");
    assert.equal(
        releaseContentType("asset.unknown"),
        "application/octet-stream",
    );
    assert.equal(releaseContentType("asset"), "application/octet-stream");
});

test("marks only versioned release asset paths as immutable", () => {
    assert.equal(
        releaseCacheControl("/releases/widgets/project/widget/1.0.0/app.js"),
        "public, max-age=31536000, immutable",
    );
    assert.equal(
        releaseCacheControl("/releases/widgets/project/widget/app.js"),
        "no-store",
    );
    assert.equal(releaseCacheControl("/releases/other.js"), "no-store");
});

test("serves release asset headers for HEAD requests without a body", () => {
    const res = {
        status: null,
        headers: null,
        body: "",
        writeHead(status, headers) {
            res.status = status;
            res.headers = headers;
        },
        end(chunk = "") {
            res.body += chunk;
        },
    };
    serveReleaseFile(
        { method: "HEAD" },
        res,
        "/tmp/asset.js",
        "/releases/widgets/project/widget/1.0.0/asset.js",
    );
    assert.equal(res.status, 200);
    assert.equal(res.headers["content-type"], "text/javascript; charset=utf-8");
    assert.equal(
        res.headers["cache-control"],
        "public, max-age=31536000, immutable",
    );
    assert.equal(res.headers["access-control-allow-origin"], "*");
    assert.equal(res.body, "");
});

test("streams release asset content for GET requests", async () => {
    await withRegistry(async (registryRoot) => {
        const filePath = path.join(registryRoot, "asset.txt");
        writeFileSync(filePath, "release asset content");
        const chunks = [];
        const res = new Writable({
            write(chunk, _encoding, callback) {
                chunks.push(chunk);
                callback();
            },
        });
        res.status = null;
        res.headers = null;
        res.writeHead = (status, headers) => {
            res.status = status;
            res.headers = headers;
        };
        await new Promise((resolve, reject) => {
            res.on("finish", resolve);
            res.on("error", reject);
            serveReleaseFile(
                { method: "GET" },
                res,
                filePath,
                "/releases/asset.txt",
            );
        });
        assert.equal(res.status, 200);
        assert.equal(res.headers["content-type"], "text/plain; charset=utf-8");
        assert.equal(res.headers["cache-control"], "no-store");
        assert.equal(
            Buffer.concat(chunks).toString("utf8"),
            "release asset content",
        );
    });
});
