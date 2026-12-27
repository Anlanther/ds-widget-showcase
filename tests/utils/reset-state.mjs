import { rmSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const workspaceRoot = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const stateFile = process.argv[2] ?? "tmp/playwright-visual/state.json";
rmSync(resolve(workspaceRoot, stateFile), { force: true });
