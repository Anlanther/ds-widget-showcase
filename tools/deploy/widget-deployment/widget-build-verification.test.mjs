import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { workspaceRoot } from "../repository/git.mjs";
import {
    displayPath,
    verifyWidgetBuildOutputs,
} from "./widget-build-verification.mjs";

function withTempDirectory(callback) {
    const directory = fs.mkdtempSync(
        path.join(os.tmpdir(), "widget-build-verification-"),
    );
    try {
        return callback(directory);
    } finally {
        fs.rmSync(directory, { recursive: true, force: true });
    }
}

function writeWidgetBuild(buildRoot, widgetType) {
    const browserDirectory = path.join(buildRoot, widgetType, "browser");
    fs.mkdirSync(browserDirectory, { recursive: true });
    fs.writeFileSync(
        path.join(browserDirectory, "index.html"),
        `<html>${widgetType}</html>`,
        "utf8",
    );
    return browserDirectory;
}

test("verifyWidgetBuildOutputs reports existing output paths", () => {
    withTempDirectory((tempRoot) => {
        const buildRoot = path.join(tempRoot, "build");
        const creditDirectory = writeWidgetBuild(buildRoot, "credit-ratings");
        writeWidgetBuild(buildRoot, "security-search");
        const verified = verifyWidgetBuildOutputs({
            project: {
                widgets: [
                    { widgetType: "credit-ratings" },
                    { widgetType: "security-search" },
                ],
            },
            buildRootPath: buildRoot,
        });
        assert.deepEqual(
            verified.map((item) => item.widget.widgetType),
            ["credit-ratings", "security-search"],
        );
        assert.equal(verified[0].directory, creditDirectory);
    });
});

test("verifyWidgetBuildOutputs reports all missing output directories", () => {
    withTempDirectory((tempRoot) => {
        const buildRoot = path.join(tempRoot, "build");
        fs.mkdirSync(buildRoot, { recursive: true });
        assert.throws(
            () =>
                verifyWidgetBuildOutputs({
                    project: {
                        widgets: [
                            { widgetType: "credit-ratings" },
                            { widgetType: "security-search" },
                        ],
                    },
                    buildRootPath: buildRoot,
                    workspaceRoot,
                }),
            (error) => {
                assert.match(
                    error.message,
                    /Widget build output verification failed:/,
                );
                assert.match(
                    error.message,
                    /Built widget assets for "credit-ratings" are missing/,
                );
                assert.match(
                    error.message,
                    /Built widget assets for "security-search" are missing/,
                );
                return true;
            },
        );
    });
});

test("displayPath returns workspace-relative POSIX paths and keeps outside paths", () => {
    const root = path.resolve("/workspace/root");
    assert.equal(
        displayPath(root, path.join(root, "dist", "widgets", "alpha")),
        "dist/widgets/alpha",
    );
    assert.equal(displayPath(root, path.resolve("/outside/path")), "/outside/path");
});
