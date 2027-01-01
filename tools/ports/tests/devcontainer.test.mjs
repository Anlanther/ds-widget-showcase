import assert from "node:assert/strict";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import {
    parseForwardedPort,
    planForwardPorts,
    syncDevContainerPorts,
} from "../lib/devcontainer.mjs";

test("parses forwarded ports and plans missing entries", () => {
    assert.equal(parseForwardedPort(4200), 4200);
    assert.equal(parseForwardedPort("https://localhost:4500"), 4500);
    assert.equal(parseForwardedPort("  4400  "), 4400);
    for (const value of ["abc", "", null, undefined, {}, []]) {
        assert.equal(Number.isNaN(parseForwardedPort(value)), true);
    }
    assert.deepEqual(
        planForwardPorts({ forwardPorts: [4300, "localhost:4400"] }, [
            ["showcase", 4200],
            ["localWidgetHost", 4300],
            ["localBackend", 4400],
        ]),
        {
            forwardPorts: [4200, 4300, "localhost:4400"],
            changed: true,
            added: [{ name: "showcase", port: 4200 }],
        },
    );
    assert.equal(
        planForwardPorts({ forwardPorts: [4200] }, [["x", 4200]]).changed,
        false,
    );
});

test("syncs the local devcontainer only when ports are missing", async () => {
    const workspaceRoot = await mkdtemp(path.join(os.tmpdir(), "ports-sync-"));
    try {
        const devContainerPath = path.join(
            workspaceRoot,
            ".devcontainer",
            "devcontainer.json",
        );
        await mkdir(path.dirname(devContainerPath), { recursive: true });
        await writeFile(
            devContainerPath,
            JSON.stringify({ name: "test", forwardPorts: [4300] }, null, 2),
        );
        const logs = [];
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
        await syncDevContainerPorts(workspaceRoot, [
            ["showcase", 4200],
            ["localWidgetHost", 4300],
        ]);
        assert.equal(await readFile(devContainerPath, "utf-8"), updated);
    } finally {
        await rm(workspaceRoot, { recursive: true, force: true });
    }
});
