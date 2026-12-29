import assert from "node:assert/strict";
import { mkdtemp, mkdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import {
    createLocalRuntimeConfigMiddleware,
    loadLocalRuntimeConfig,
    withLocalReleaseMetadata,
} from "./local-runtime-config.ts";

test("local release metadata overrides version, commit and served time", () => {
    const result = withLocalReleaseMetadata(
        {
            remoteManifestUrl: "module-federation.manifest.json",
            release: { environment: "local", version: "0.0.0" },
        },
        {
            version: "1.2.3",
            commit: "abcdef1234567890",
            servedAt: "2026-12-29T10:00:00.000Z",
        },
    );

    assert.deepEqual(result, {
        remoteManifestUrl: "module-federation.manifest.json",
        release: {
            environment: "local",
            version: "1.2.3",
            commit: "abcdef1234567890",
            servedAt: "2026-12-29T10:00:00.000Z",
        },
    });
});

test("loadLocalRuntimeConfig reads the checked-in config shape and local metadata", async () => {
    const workspaceRoot = await mkdtemp(path.join(tmpdir(), "local-config-"));
    try {
        const publicDirectory = path.join(
            workspaceRoot,
            "apps",
            "showcase",
            "public",
        );
        await mkdir(publicDirectory, { recursive: true });
        await writeFile(
            path.join(workspaceRoot, "package.json"),
            JSON.stringify({ version: "2.4.0" }),
            "utf8",
        );
        await writeFile(
            path.join(publicDirectory, "runtime-config.json"),
            JSON.stringify({
                remoteManifestUrl: "module-federation.manifest.json",
                release: { environment: "local", version: "0.0.0" },
            }),
            "utf8",
        );

        const result = loadLocalRuntimeConfig(workspaceRoot, {
            servedAt: "2026-12-29T11:00:00.000Z",
            runGit: () => "1234567890abcdef\n",
        });

        assert.deepEqual(result, {
            remoteManifestUrl: "module-federation.manifest.json",
            release: {
                environment: "local",
                version: "2.4.0",
                commit: "1234567890abcdef",
                servedAt: "2026-12-29T11:00:00.000Z",
            },
        });
    } finally {
        await rm(workspaceRoot, { recursive: true, force: true });
    }
});

test("loadLocalRuntimeConfig falls back to GITHUB_SHA when git is unavailable", async () => {
    const workspaceRoot = await mkdtemp(path.join(tmpdir(), "local-config-"));
    try {
        const publicDirectory = path.join(
            workspaceRoot,
            "apps",
            "showcase",
            "public",
        );
        await mkdir(publicDirectory, { recursive: true });
        await writeFile(
            path.join(publicDirectory, "runtime-config.json"),
            JSON.stringify({
                release: { environment: "local", version: "0.0.0" },
            }),
            "utf8",
        );

        const result = loadLocalRuntimeConfig(workspaceRoot, {
            servedAt: "2026-12-29T11:00:00.000Z",
            runGit: () => "",
            env: { GITHUB_SHA: "fedcba9876543210" },
        });

        assert.deepEqual(result, {
            release: {
                environment: "local",
                version: null,
                commit: "fedcba9876543210",
                servedAt: "2026-12-29T11:00:00.000Z",
            },
        });
    } finally {
        await rm(workspaceRoot, { recursive: true, force: true });
    }
});

test("loadLocalRuntimeConfig returns null when the checked-in config is unavailable", async () => {
    const workspaceRoot = await mkdtemp(path.join(tmpdir(), "local-config-"));
    try {
        assert.equal(loadLocalRuntimeConfig(workspaceRoot), null);
    } finally {
        await rm(workspaceRoot, { recursive: true, force: true });
    }
});

test("middleware serves runtime config with no-store caching and falls through otherwise", () => {
    const middleware = createLocalRuntimeConfigMiddleware({
        release: { environment: "local" },
    });
    const headers = new Map();
    const response = {
        statusCode: 0,
        body: "",
        setHeader(name, value) {
            headers.set(name.toLowerCase(), value);
        },
        end(body = "") {
            this.body = body;
        },
    };
    let nextCalls = 0;
    const next = () => {
        nextCalls++;
    };

    middleware(
        { method: "GET", url: "/runtime-config.json?cache=1" },
        response,
        next,
    );
    assert.equal(nextCalls, 0);
    assert.equal(response.statusCode, 200);
    assert.equal(
        headers.get("content-type"),
        "application/json; charset=utf-8",
    );
    assert.equal(headers.get("cache-control"), "no-store");
    assert.deepEqual(JSON.parse(response.body), {
        release: { environment: "local" },
    });

    middleware({ method: "GET", url: "/other.json" }, response, next);
    assert.equal(nextCalls, 1);
});
