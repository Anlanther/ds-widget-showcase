import fs from "node:fs";
import path from "node:path";

const WORKSPACE_ROOT = path.resolve(__dirname, "../..");

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readJson(filePath: string): unknown {
    return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

export function countLifecycleRecords(): number {
    const directory = path.join(WORKSPACE_ROOT, "configuration", "widgets");
    return fs
        .readdirSync(directory)
        .filter((fileName) => fileName.endsWith(".json")).length;
}

export function countCompositionPlacements(widgetType: string): number {
    const appsRoot = path.join(WORKSPACE_ROOT, "configuration", "apps");
    let placements = 0;
    for (const entry of fs.readdirSync(appsRoot, { withFileTypes: true })) {
        if (!entry.isDirectory()) {
            continue;
        }
        const filePath = path.join(appsRoot, entry.name, "composition.json");
        if (!fs.existsSync(filePath)) {
            continue;
        }
        const definition = readJson(filePath);
        if (!isRecord(definition) || !Array.isArray(definition["workspaces"])) {
            continue;
        }
        for (const workspace of definition["workspaces"]) {
            if (
                !isRecord(workspace) ||
                !Array.isArray(workspace["placements"])
            ) {
                continue;
            }
            for (const placement of workspace["placements"]) {
                if (
                    isRecord(placement) &&
                    placement["widgetType"] === widgetType
                ) {
                    placements += 1;
                }
            }
        }
    }
    return placements;
}
