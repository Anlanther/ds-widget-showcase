import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { DateService } from "../date-service.mjs";
import { validateCompositionDefinition } from "../projects/composition.mjs";
import { loadConfiguredAppSeeds } from "../projects/app-seeds.mjs";
import { loadProjectRegistry } from "../projects/project-registry.mjs";
import { loadWidgetCatalogue } from "../projects/widget-inventory.mjs";

const workspaceRoot = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    "../..",
);

function isRecord(value) {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value) {
    return typeof value === "string" && value.trim().length > 0;
}

function compositionFixtureFiles() {
    const appsRoot = path.join(workspaceRoot, "configuration", "apps");
    if (!fs.existsSync(appsRoot)) {
        return [];
    }
    return fs
        .readdirSync(appsRoot, { withFileTypes: true })
        .filter((entry) => entry.isDirectory())
        .map((entry) => path.join(appsRoot, entry.name, "composition.json"))
        .filter((filePath) => fs.existsSync(filePath))
        .sort();
}

export function createSeedCompositions() {
    const { apps, errors: appErrors } = loadConfiguredAppSeeds(workspaceRoot);
    if (appErrors.length > 0) {
        throw new Error(
            `Configured app seeds are invalid:\n- ${appErrors.join("\n- ")}`,
        );
    }
    const catalogue = loadWidgetCatalogue(workspaceRoot);
    const registry = loadProjectRegistry(workspaceRoot);
    const now = DateService.nowISO();
    const definitions = [];
    for (const filePath of compositionFixtureFiles()) {
        const folderName = path.basename(path.dirname(filePath));
        let definition;
        try {
            definition = JSON.parse(fs.readFileSync(filePath, "utf8"));
        } catch (error) {
            throw new Error(
                `configuration/apps/${folderName}/composition.json is not valid JSON: ${error instanceof Error ? error.message : String(error)}`,
                { cause: error },
            );
        }
        const errors = validateCompositionDefinition(definition, {
            apps,
            catalogue,
            registry,
            workflowId: folderName,
        });
        if (errors.length > 0) {
            throw new Error(
                `configuration/apps/${folderName}/composition.json is invalid:\n- ${errors.join("\n- ")}`,
            );
        }
        definitions.push({
            ...definition,
            revision: 1,
            updatedAt: now,
        });
    }
    return { seeded: true, definitions };
}

export function normalizeStoredCompositions(value) {
    if (
        !isRecord(value) ||
        value["seeded"] !== true ||
        !Array.isArray(value["definitions"])
    ) {
        return { compositions: createSeedCompositions(), changed: true };
    }
    const definitions = [];
    let changed = false;
    for (const item of value["definitions"]) {
        if (
            !isRecord(item) ||
            !isNonEmptyString(item["workflowId"]) ||
            !isNonEmptyString(item["appId"]) ||
            !isNonEmptyString(item["ownerProjectId"]) ||
            !Number.isInteger(item["revision"]) ||
            item["revision"] < 1 ||
            !isNonEmptyString(item["updatedAt"]) ||
            !Array.isArray(item["workspaces"])
        ) {
            changed = true;
            continue;
        }
        definitions.push(item);
    }
    return {
        compositions: { seeded: true, definitions },
        changed,
    };
}
