import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const PORTS_ROOT = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    "..",
);
const WORKSPACE_ROOT = path.resolve(PORTS_ROOT, "../..");

function runCheck(args = []) {
    return spawnSync(
        process.execPath,
        [path.join(PORTS_ROOT, "check-ports.mjs"), ...args],
        {
            cwd: WORKSPACE_ROOT,
            encoding: "utf8",
        },
    );
}

test("reports a consistent port registry for the workspace", () => {
    const result = runCheck();
    assert.equal(result.status, 0, result.stderr);
    assert.equal(result.stderr, "");
    assert.match(
        result.stdout,
        /^\[ports\] Port registry is consistent: \d+ reserved ports, \d+ widget remotes?\.\n$/,
    );
});
