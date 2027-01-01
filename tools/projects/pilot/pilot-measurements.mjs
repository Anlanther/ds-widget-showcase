import { DateService } from "../../date-service.mjs";
import {
    isNonEmptyString,
    isNonNegativeInteger,
    isPositiveInteger,
    isRecord,
} from "../../shared/validation/validation.mjs";
import {
    fileExists,
    readJsonFile,
    releaseFileExists,
} from "../support/workspace.mjs";

const RECORD_PATH = "configuration/measurements/pilot.json";
const METRIC_KEYS = [
    "releaseLeadTime",
    "catalogueStartupRequests",
    "rollbackTime",
];
const TIMED_METRICS = ["releaseLeadTime", "rollbackTime"];

function validatePilotHeader(record) {
    const errors = [];
    if (record.schemaVersion !== 1) errors.push("schemaVersion must be 1.");
    if (!isNonEmptyString(record.environment)) {
        errors.push("environment must be a non-empty string.");
    }
    if (
        !isNonEmptyString(record.recordedAt) ||
        !DateService.isValid(record.recordedAt)
    ) {
        errors.push("recordedAt must be a valid date string.");
    }
    if (
        !Array.isArray(record.commands) ||
        record.commands.length === 0 ||
        !record.commands.every(isNonEmptyString)
    ) {
        errors.push("commands must be a non-empty array of command strings.");
    }
    return errors;
}

function validateMetricKeys(metrics) {
    const errors = [];
    for (const key of Object.keys(metrics)) {
        if (!METRIC_KEYS.includes(key)) {
            errors.push(`metrics.${key} is not a recognized pilot metric.`);
        }
    }
    for (const key of METRIC_KEYS) {
        if (!(key in metrics)) errors.push(`metrics.${key} is missing.`);
    }
    return errors;
}

function validateTimedMetric(metric, label, { workspaceRoot, registry }) {
    if (!isRecord(metric)) return [`metrics.${label} must be an object.`];
    const errors = [];
    if (
        !isPositiveInteger(metric.valueMs) ||
        !isPositiveInteger(metric.budgetMs) ||
        metric.valueMs > metric.budgetMs
    ) {
        errors.push(
            `metrics.${label} must declare positive integer valueMs and budgetMs with valueMs <= budgetMs.`,
        );
    }
    if (!fileExists(workspaceRoot, metric.source)) {
        errors.push(`metrics.${label}.source must reference an existing evidence file.`);
    }
    if (!isNonEmptyString(metric.command)) {
        errors.push(`metrics.${label}.command must be a non-empty string.`);
    }
    const projectId = metric.projectId;
    if (!isNonEmptyString(projectId) || !registry?.has(projectId)) {
        errors.push(`metrics.${label}.projectId must reference a registered project.`);
    }
    if (label === "releaseLeadTime") {
        if (!isNonEmptyString(metric.releaseId)) {
            errors.push("metrics.releaseLeadTime.releaseId must be a non-empty string.");
        } else if (
            isNonEmptyString(projectId) &&
            !releaseFileExists(workspaceRoot, projectId, metric.releaseId)
        ) {
            errors.push(
                "metrics.releaseLeadTime.releaseId must reference an existing release descriptor for the project.",
            );
        }
    }
    if (label === "rollbackTime") {
        for (const field of ["failedReleaseId", "restoredReleaseId"]) {
            if (
                !isNonEmptyString(projectId) ||
                !isNonEmptyString(metric[field]) ||
                !releaseFileExists(workspaceRoot, projectId, metric[field])
            ) {
                errors.push(
                    `metrics.rollbackTime.${field} must reference an existing release descriptor for the project.`,
                );
            }
        }
    }
    return errors;
}

function validateCatalogueStartup(startup, workspaceRoot) {
    if (startup === undefined) return [];
    if (!isRecord(startup)) {
        return ["metrics.catalogueStartupRequests must be an object."];
    }
    const errors = [];
    if (
        !isPositiveInteger(startup.catalogueRequests) ||
        !isPositiveInteger(startup.budgetCatalogueRequests) ||
        startup.catalogueRequests > startup.budgetCatalogueRequests
    ) {
        errors.push(
            "metrics.catalogueStartupRequests must declare positive integer catalogueRequests and budgetCatalogueRequests with catalogueRequests <= budgetCatalogueRequests.",
        );
    }
    if (
        !isNonNegativeInteger(startup.usedRemoteEntryRequests) ||
        !isNonNegativeInteger(startup.unusedRemoteEntryRequests) ||
        !isNonNegativeInteger(startup.budgetUnusedRemoteEntryRequests) ||
        startup.unusedRemoteEntryRequests > startup.budgetUnusedRemoteEntryRequests
    ) {
        errors.push(
            "metrics.catalogueStartupRequests must declare non-negative remote entry counts within budgetUnusedRemoteEntryRequests.",
        );
    }
    if (!fileExists(workspaceRoot, startup.source)) {
        errors.push(
            "metrics.catalogueStartupRequests.source must reference an existing evidence file.",
        );
    }
    if (!isNonEmptyString(startup.command)) {
        errors.push(
            "metrics.catalogueStartupRequests.command must be a non-empty string.",
        );
    }
    return errors;
}

export function validatePilotMeasurementsRecord(
    record,
    { workspaceRoot, registry } = {},
) {
    if (!isRecord(record)) {
        return ["Pilot measurements record must be a JSON object."];
    }
    const errors = validatePilotHeader(record);
    if (!isRecord(record.metrics)) {
        return [...errors, "metrics must be an object."];
    }
    const metrics = record.metrics;
    errors.push(...validateMetricKeys(metrics));
    const root = workspaceRoot ?? ".";
    for (const key of TIMED_METRICS) {
        if (key in metrics) {
            errors.push(...validateTimedMetric(metrics[key], key, { workspaceRoot: root, registry }));
        }
    }
    errors.push(...validateCatalogueStartup(metrics.catalogueStartupRequests, root));
    return errors;
}

export function readPilotMeasurements(workspaceRoot, { registry } = {}) {
    const result = readJsonFile(workspaceRoot, RECORD_PATH);
    if (result.errors.length > 0) {
        return { measurements: undefined, errors: result.errors };
    }
    return {
        measurements: result.value,
        errors: validatePilotMeasurementsRecord(result.value, {
            workspaceRoot,
            registry,
        }).map((error) => `${RECORD_PATH}: ${error}`),
    };
}
