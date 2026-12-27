import assert from "node:assert/strict";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { syncDevContainerPorts } from "./devcontainer-sync.mjs";

async function withDevContainer(content, run) {
    const workspaceRoot = await mkdtemp(path.join(os.tmpdir(), "ports-sync-"));
    try {
        await mkdir(path.join(workspaceRoot, ".devcontainer"), {
            recursive: true,
        });
        const devContainerPath = path.join(
            workspaceRoot,
            ".devcontainer",
            "devcontainer.json",
        );
        await writeFile(devContainerPath, content);
        await run({ workspaceRoot, devContainerPath });
    } finally {
        await rm(workspaceRoot, { recursive: true, force: true });
    }
}

test("adds missing ports, logs them and sorts forwardPorts", async () => {
    const initial = JSON.stringify(
        { name: "test", forwardPorts: [4300] },
        null,
        2,
    );
    const logs = [];
    await withDevContainer(initial, async ({ workspaceRoot, devContainerPath }) => {
        await syncDevContainerPorts(
            workspaceRoot,
            [
                ["showcase", 4200],
                ["localWidgetHost", 4300],
            ],
            { log: (message) => logs.push(message) },
        );
        assert.deepEqual(logs, [
            "[ports] Added 4200 (showcase) to .devcontainer/devcontainer.json forwardPorts.",
        ]);
        const updated = await readFile(devContainerPath, "utf-8");
        assert.equal(
            updated,
            `${JSON.stringify({ name: "test", forwardPorts: [4200, 4300] }, null, 4)}\n`,
        );
    });
});

test("does not rewrite devcontainer.json when no ports are missing", async () => {
    const initial = JSON.stringify(
        { name: "test", forwardPorts: [4200, 4300] },
        null,
        2,
    );
    const logs = [];
    await withDevContainer(initial, async ({ workspaceRoot, devContainerPath }) => {
        await syncDevContainerPorts(
            workspaceRoot,
            [
                ["showcase", 4200],
                ["localWidgetHost", 4300],
            ],
            { log: (message) => logs.push(message) },
        );
        assert.deepEqual(logs, []);
        assert.equal(await readFile(devContainerPath, "utf-8"), initial);
    });
});
