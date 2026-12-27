import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { DateService } from "../date-service.mjs";
import {
    createCompositionExport,
    validateCompositionExportDocument,
} from "../projects/composition/composition-export.mjs";
import { validateCompositionDefinition } from "../projects/composition/composition.mjs";
import { loadConfiguredAppSeeds } from "../projects/records/app-seeds.mjs";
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

function loadCompositionFixtures() {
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
        const exportValidation = validateCompositionExportDocument(
            createCompositionExport(definition, { exportedAt: now }),
        );
        if (exportValidation.errors.length > 0) {
            throw new Error(
                `configuration/apps/${folderName}/composition.json is not a valid versioned export:\n- ${exportValidation.errors.join("\n- ")}`,
            );
        }
        definitions.push({
            ...definition,
            revision: 1,
            updatedAt: now,
        });
    }
    return { definitions, registry, now };
}

export function createSeedCompositions() {
    const { definitions } = loadCompositionFixtures();
    return { seeded: true, definitions };
}

export function createSeedCompositionPublications() {
    const { definitions, registry, now } = loadCompositionFixtures();
    const environments = {};
    for (const definition of definitions) {
        const record = registry.get(definition.ownerProjectId);
        const supportedEnvironments = record?.supportedEnvironments ?? [
            "preview",
            "development",
        ];
        for (const environment of supportedEnvironments) {
            if (!environments[environment]) {
                environments[environment] = { environment, publications: [] };
            }
            environments[environment].publications.push({
                environment,
                workflowId: definition.workflowId,
                appId: definition.appId,
                ownerProjectId: definition.ownerProjectId,
                definitionRevision: definition.revision,
                publicationRevision: 1,
                catalogueRevision: 1,
                publishedAt: now,
                publishedBy: "seed",
                approvedBy: [],
                reason: "Seeded baseline composition",
            });
        }
    }
    for (const record of Object.values(environments)) {
        record.publications.sort((first, second) =>
            first.workflowId.localeCompare(second.workflowId),
        );
    }
    return { seeded: true, environments };
}

export function createSeedCompositionState() {
    return {
        compositions: createSeedCompositions(),
        compositionPublications: createSeedCompositionPublications(),
    };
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

function isValidPublication(value, environment) {
    return (
        isRecord(value) &&
        value["environment"] === environment &&
        isNonEmptyString(value["workflowId"]) &&
        isNonEmptyString(value["appId"]) &&
        isNonEmptyString(value["ownerProjectId"]) &&
        Number.isInteger(value["definitionRevision"]) &&
        value["definitionRevision"] >= 1 &&
        Number.isInteger(value["publicationRevision"]) &&
        value["publicationRevision"] >= 1 &&
        Number.isInteger(value["catalogueRevision"]) &&
        value["catalogueRevision"] >= 1 &&
        isNonEmptyString(value["publishedAt"]) &&
        isNonEmptyString(value["publishedBy"])
    );
}

export function normalizeStoredCompositionPublications(value) {
    if (
        !isRecord(value) ||
        value["seeded"] !== true ||
        !isRecord(value["environments"])
    ) {
        return {
            compositionPublications: createSeedCompositionPublications(),
            changed: true,
        };
    }
    const environments = {};
    let changed = false;
    for (const [environment, record] of Object.entries(value["environments"])) {
        if (
            !isNonEmptyString(environment) ||
            !isRecord(record) ||
            !Array.isArray(record["publications"])
        ) {
            changed = true;
            continue;
        }
        const publications = [];
        for (const publication of record["publications"]) {
            if (!isValidPublication(publication, environment)) {
                changed = true;
                continue;
            }
            publications.push({
                ...publication,
                approvedBy: Array.isArray(publication["approvedBy"])
                    ? publication["approvedBy"]
                    : [],
            });
        }
        environments[environment] = { environment, publications };
    }
    if (Object.keys(environments).length === 0) {
        return {
            compositionPublications: createSeedCompositionPublications(),
            changed: true,
        };
    }
    return {
        compositionPublications: { seeded: true, environments },
        changed,
    };
}
