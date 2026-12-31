import fs from "node:fs";
import path from "node:path";
import { isRecord } from "../shared/validation/validation.mjs";
import {
    validatePilotHeader,
    validateMetricKeys,
} from "./pilot/pilot-schema.mjs";
import { validateCatalogueStartupRequests } from "./pilot/pilot-startup-metrics.mjs";
import { validateTimedMetrics } from "./pilot/pilot-timed-metrics.mjs";

export function validatePilotMeasurementsRecord(
    record,
    { workspaceRoot, registry } = {},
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
    errors.push(
        ...validateTimedMetrics(metrics, {
            workspaceRoot: workspaceRoot ?? ".",
            registry,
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

export function readPilotMeasurements(workspaceRoot, { registry } = {}) {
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
    const recordErrors = validatePilotMeasurementsRecord(measurements, {
        workspaceRoot,
        registry,
    });
    return {
        measurements,
        errors: recordErrors.map(
            (error) => `configuration/measurements/pilot.json: ${error}`,
        ),
    };
}
