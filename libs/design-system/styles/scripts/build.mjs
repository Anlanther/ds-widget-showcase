import { cpSync, mkdirSync, rmSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const packageRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const workspaceRoot = resolve(packageRoot, "../../..");
const outputDir = resolve(workspaceRoot, "dist/libs/design-system/styles");

rmSync(outputDir, { recursive: true, force: true });
mkdirSync(outputDir, { recursive: true });
cpSync(resolve(packageRoot, "package.json"), resolve(outputDir, "package.json"));
cpSync(resolve(packageRoot, "scss"), resolve(outputDir, "scss"), {
    recursive: true,
});
