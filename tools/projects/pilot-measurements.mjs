import fs from "node:fs";
import path from "node:path";
import { isNonEmptyString, isRecord } from "../shared/validation/validation.mjs";
import {
    summarizeCrossDomainReuse,
    validateCrossDomainReuse,
} from "./pilot/cross-domain-reuse.mjs";
import { validatePilotHeader, validateMetricKeys } from "./pilot/pilot-schema.mjs";
import { validateCatalogueStartupRequests } from "./pilot/pilot-startup-metrics.mjs";
import { validateTimedMetrics } from "./pilot/pilot-timed-metrics.mjs";

export { summarizeCrossDomainReuse };

export function loadCompositionFixtures(workspaceRoot) {
    const appsRoot = path.join(workspaceRoot, "configuration", "apps");
    if (!fs.existsSync(appsRoot)) {
        return { definitions: [], errors: [] };
    }
    const definitions = [];
    const errors = [];
    const folders = fs
        .readdirSync(appsRoot, { withFileTypes: true })
        .filter((entry) => entry.isDirectory())
        .sort((first, second) => first.name.localeCompare(second.name));
    for (const folder of folders) {
        const filePath = path.join(appsRoot, folder.name, "composition.json");
        if (!fs.existsSync(filePath)) {
            continue;
        }
        try {
            const definition = JSON.parse(fs.readFileSync(filePath, "utf8"));
            if (isRecord(definition)) {
                definitions.push(definition);
            }
        } catch (error) {
            errors.push(
                `configuration/apps/${folder.name}/composition.json is not valid JSON: ${error instanceof Error ? error.message : String(error)}`,
            );
        }
    }
    return { definitions, errors };
}

export function validatePilotMeasurementsRecord(
    record,
    { workspaceRoot, registry, inventory, definitions } = {},
) {
    if (!isRecord(record)) {
        return ["Pilot measurements record must be a JSON object."];
    }
    const errors = validatePilotHeader(record);
    const metrics = record["metrics"];
    if (!isRecord(metrics)) {
        return [...errors, "metrics must be an object."];
    }
    errors.push(...validateMetricKeys(metrics));
    const compositionDefinitions =
        definitions ??
        loadCompositionFixtures(workspaceRoot ?? ".").definitions;
    const definitionIds = new Set(
        compositionDefinitions
            .map((definition) => definition?.workflowId)
            .filter(isNonEmptyString),
    );
    errors.push(
        ...validateCrossDomainReuse(metrics["crossDomainReuse"], {
            definitions: compositionDefinitions,
            inventory,
            registry,
        }),
    );
    errors.push(
        ...validateTimedMetrics(metrics, {
            workspaceRoot: workspaceRoot ?? ".",
            registry,
            definitionIds,
        }),
    );
    errors.push(
        ...validateCatalogueStartupRequests(
            metrics["catalogueStartupRequests"],
            workspaceRoot ?? ".",
        ),
    );
    return errors;
}

export function readPilotMeasurements(
    workspaceRoot,
    { registry, inventory, definitions } = {},
) {
    const filePath = path.join(
        workspaceRoot,
        "configuration",
        "measurements",
        "pilot.json",
    );
    if (!fs.existsSync(filePath)) {
        return {
            measurements: undefined,
            errors: ["configuration/measurements/pilot.json is missing."],
        };
    }
    let measurements;
    try {
        measurements = JSON.parse(fs.readFileSync(filePath, "utf8"));
    } catch (error) {
        return {
            measurements: undefined,
            errors: [
                `configuration/measurements/pilot.json is not valid JSON: ${error instanceof Error ? error.message : String(error)}`,
            ],
        };
    }
    const fixtureResult =
        definitions !== undefined
            ? { definitions, errors: [] }
            : loadCompositionFixtures(workspaceRoot);
    const recordErrors = validatePilotMeasurementsRecord(measurements, {
        workspaceRoot,
        registry,
        inventory,
        definitions: fixtureResult.definitions,
    });
    return {
        measurements,
        errors: [
            ...fixtureResult.errors,
            ...recordErrors.map(
                (error) => `configuration/measurements/pilot.json: ${error}`,
            ),
        ],
    };
}
