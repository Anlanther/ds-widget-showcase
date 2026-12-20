import { rmSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const workspaceRoot = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
rmSync(resolve(workspaceRoot, "tmp/playwright-pages/state.json"), {
    force: true,
});
