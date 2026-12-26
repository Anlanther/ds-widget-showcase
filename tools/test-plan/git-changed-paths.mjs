import { spawnSync } from "node:child_process";

export function gitChangedPaths(workspaceRoot, base, head) {
    const range = head ? `${base}...${head}` : `${base}...HEAD`;
    const result = spawnSync("git", ["diff", "--name-only", range], {
        cwd: workspaceRoot,
        encoding: "utf8",
    });
    if (result.status !== 0) {
        return [];
    }
    return result.stdout
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean);
}
