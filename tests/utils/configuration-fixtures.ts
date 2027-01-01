import fs from "node:fs";
import path from "node:path";

const WORKSPACE_ROOT = path.resolve(__dirname, "../..");

export function countLifecycleRecords(): number {
    const directory = path.join(WORKSPACE_ROOT, "configuration", "widgets");
    return fs
        .readdirSync(directory)
        .filter((fileName) => fileName.endsWith(".json")).length;
}
