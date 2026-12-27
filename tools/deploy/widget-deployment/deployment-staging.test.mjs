import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { computeDirectoryDigest } from "../../releases/publishing/registry-assets.mjs";
import { stageWidgetAssets } from "./deployment-staging.mjs";

function withTempDirectory(callback) {
    const directory = fs.mkdtempSync(
        path.join(os.tmpdir(), "deployment-staging-"),
    );
    try {
        return callback(directory);
    } finally {
        fs.rmSync(directory, { recursive: true, force: true });
    }
}

test("stages widget assets, replaces stale output and verifies digests", () => {
    withTempDirectory((tempRoot) => {
        const sourceDirectory = path.join(tempRoot, "source");
        fs.mkdirSync(path.join(sourceDirectory, "nested"), { recursive: true });
        fs.writeFileSync(
            path.join(sourceDirectory, "index.html"),
            "<html>alpha</html>",
            "utf8",
        );
        fs.writeFileSync(
            path.join(sourceDirectory, "nested", "remoteEntry.js"),
            "// alpha\n",
            "utf8",
        );
        const projectOutputDir = path.join(tempRoot, "output", "project-a");
        const staleDirectory = path.join(
            projectOutputDir,
            "widgets",
            "alpha",
            "1.0.0",
        );
        fs.mkdirSync(staleDirectory, { recursive: true });
        fs.writeFileSync(
            path.join(staleDirectory, "stale.txt"),
            "stale",
            "utf8",
        );

        const result = stageWidgetAssets({
            planWidget: {
                widgetType: "alpha",
                version: "1.0.0",
            },
            projectOutputDir,
            sourceDirectory,
        });
        assert.equal(result.stagedDirectory, staleDirectory);
        assert.equal(result.digest, computeDirectoryDigest(sourceDirectory));
        assert.equal(
            fs.existsSync(path.join(staleDirectory, "stale.txt")),
            false,
        );
        assert.equal(
            fs.readFileSync(path.join(staleDirectory, "index.html"), "utf8"),
            "<html>alpha</html>",
        );
    });
});
