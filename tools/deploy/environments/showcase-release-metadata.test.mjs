import assert from "node:assert/strict";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import {
    applyPublishedReleaseMetadata,
    writePublishedShowcaseReleaseMetadata,
} from "./showcase-release-metadata.mjs";

test("published release metadata preserves build metadata", () => {
    const result = applyPublishedReleaseMetadata(
        {
            remoteManifestUrl: "module-federation.manifest.json",
            release: {
                environment: "github-pages",
                version: "1.2.3",
                commit: "abcdef1234567890",
                builtAt: "2026-12-29T10:00:00.000Z",
            },
        },
        {
            deploymentTag: "deploy/github-pages/showcase/2026.12.29-1",
            deployedAt: "2026-12-29T11:00:00.000Z",
            deployedUrl: "https://example.github.io/showcase/",
        },
    );

    assert.deepEqual(result, {
        remoteManifestUrl: "module-federation.manifest.json",
        release: {
            environment: "github-pages",
            version: "1.2.3",
            commit: "abcdef1234567890",
            builtAt: "2026-12-29T10:00:00.000Z",
            deploymentTag: "deploy/github-pages/showcase/2026.12.29-1",
            deployedAt: "2026-12-29T11:00:00.000Z",
            deployedUrl: "https://example.github.io/showcase/",
        },
    });
});

test("writePublishedShowcaseReleaseMetadata updates runtime-config.json in place", async () => {
    const artifactDirectory = await mkdtemp(
        path.join(tmpdir(), "showcase-artifact-"),
    );
    try {
        const configPath = path.join(artifactDirectory, "runtime-config.json");
        await writeFile(
            configPath,
            JSON.stringify({
                remoteManifestUrl: "module-federation.manifest.json",
                release: {
                    environment: "github-pages",
                    version: "1.2.3",
                    commit: "abcdef1234567890",
                    builtAt: "2026-12-29T10:00:00.000Z",
                },
            }),
            "utf8",
        );

        await writePublishedShowcaseReleaseMetadata({
            artifactDirectory,
            deploymentTag: "deploy/github-pages/showcase/2026.12.29-1",
            deployedAt: "2026-12-29T11:00:00.000Z",
            deployedUrl: "https://example.github.io/showcase/",
        });

        const raw = await readFile(configPath, "utf8");
        assert.ok(raw.endsWith("\n"));
        const updated = JSON.parse(raw);
        assert.equal(
            updated.remoteManifestUrl,
            "module-federation.manifest.json",
        );
        assert.equal(updated.release.version, "1.2.3");
        assert.equal(
            updated.release.deploymentTag,
            "deploy/github-pages/showcase/2026.12.29-1",
        );
        assert.equal(updated.release.deployedAt, "2026-12-29T11:00:00.000Z");
        assert.equal(
            updated.release.deployedUrl,
            "https://example.github.io/showcase/",
        );
    } finally {
        await rm(artifactDirectory, { recursive: true, force: true });
    }
});

test("writePublishedShowcaseReleaseMetadata fails on missing or invalid config", async () => {
    const artifactDirectory = await mkdtemp(
        path.join(tmpdir(), "showcase-artifact-"),
    );
    try {
        await assert.rejects(
            writePublishedShowcaseReleaseMetadata({
                artifactDirectory,
                deploymentTag: "tag",
                deployedAt: "2026-12-29T11:00:00.000Z",
                deployedUrl: "https://example.github.io/showcase/",
            }),
            /missing runtime-config\.json/,
        );

        await writeFile(
            path.join(artifactDirectory, "runtime-config.json"),
            "{not json",
            "utf8",
        );
        await assert.rejects(
            writePublishedShowcaseReleaseMetadata({
                artifactDirectory,
                deploymentTag: "tag",
                deployedAt: "2026-12-29T11:00:00.000Z",
                deployedUrl: "https://example.github.io/showcase/",
            }),
            /not valid JSON/,
        );
    } finally {
        await rm(artifactDirectory, { recursive: true, force: true });
    }
});
