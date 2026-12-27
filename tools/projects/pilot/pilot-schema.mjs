import { DateService } from "../../date-service.mjs";
import { isNonEmptyString } from "../../shared/validation/validation.mjs";

export const METRIC_KEYS = [
    "crossDomainReuse",
    "timeToComposeWorkspace",
    "releaseLeadTime",
    "catalogueStartupRequests",
    "rollbackTime",
];

export function validatePilotHeader(record) {
    const errors = [];
    if (record["schemaVersion"] !== 1) {
        errors.push("schemaVersion must be 1.");
    }
    if (!isNonEmptyString(record["environment"])) {
        errors.push("environment must be a non-empty string.");
    }
    const recordedAt = record["recordedAt"];
    if (!isNonEmptyString(recordedAt) || !DateService.isValid(recordedAt)) {
        errors.push("recordedAt must be a valid date string.");
    }
    const commands = record["commands"];
    if (
        !Array.isArray(commands) ||
        commands.length === 0 ||
        !commands.every(isNonEmptyString)
    ) {
        errors.push("commands must be a non-empty array of command strings.");
    }
    return errors;
}

export function validateMetricKeys(metrics) {
    const errors = [];
    for (const key of Object.keys(metrics)) {
        if (!METRIC_KEYS.includes(key)) {
            errors.push(`metrics.${key} is not a recognized pilot metric.`);
        }
    }
    for (const key of METRIC_KEYS) {
        if (!(key in metrics)) {
            errors.push(`metrics.${key} is missing.`);
        }
    }
    return errors;
}
