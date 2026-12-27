import {
    isNonEmptyString,
    isPositiveInteger,
    isRecord,
} from "../../shared/validation/validation.mjs";
import { fileExists, releaseFileExists } from "../records/release-paths.mjs";

const TIMED_METRICS = [
    { key: "timeToComposeWorkspace", projectIdField: false },
    { key: "releaseLeadTime", projectIdField: true },
    { key: "rollbackTime", projectIdField: true },
];

function validateTimedMetric(
    metric,
    label,
    { workspaceRoot, registry, definitionIds, projectIdField },
) {
    const errors = [];
    if (!isRecord(metric)) {
        return [`metrics.${label} must be an object.`];
    }
    if (
        !isPositiveInteger(metric["valueMs"]) ||
        !isPositiveInteger(metric["budgetMs"]) ||
        metric["valueMs"] > metric["budgetMs"]
    ) {
        errors.push(
            `metrics.${label} must declare positive integer valueMs and budgetMs with valueMs <= budgetMs.`,
        );
    }
    if (!fileExists(workspaceRoot, metric["source"])) {
        errors.push(
            `metrics.${label}.source must reference an existing evidence file.`,
        );
    }
    if (!isNonEmptyString(metric["command"])) {
        errors.push(`metrics.${label}.command must be a non-empty string.`);
    }
    if (projectIdField) {
        const projectId = metric["projectId"];
        if (!isNonEmptyString(projectId) || !registry?.has(projectId)) {
            errors.push(
                `metrics.${label}.projectId must reference a registered project.`,
            );
        }
    }
    if (label === "timeToComposeWorkspace") {
        const workflowId = metric["workflowId"];
        if (!isNonEmptyString(workflowId) || !definitionIds.has(workflowId)) {
            errors.push(
                "metrics.timeToComposeWorkspace.workflowId must reference an existing composition fixture.",
            );
        }
    }
    if (label === "releaseLeadTime") {
        const projectId = metric["projectId"];
        const releaseId = metric["releaseId"];
        if (!isNonEmptyString(releaseId)) {
            errors.push(
                "metrics.releaseLeadTime.releaseId must be a non-empty string.",
            );
        } else if (
            isNonEmptyString(projectId) &&
            !releaseFileExists(workspaceRoot, projectId, releaseId)
        ) {
            errors.push(
                "metrics.releaseLeadTime.releaseId must reference an existing release descriptor for the project.",
            );
        }
    }
    if (label === "rollbackTime") {
        const projectId = metric["projectId"];
        for (const field of ["failedReleaseId", "restoredReleaseId"]) {
            const releaseId = metric[field];
            if (
                !isNonEmptyString(projectId) ||
                !isNonEmptyString(releaseId) ||
                !releaseFileExists(workspaceRoot, projectId, releaseId)
            ) {
                errors.push(
                    `metrics.rollbackTime.${field} must reference an existing release descriptor for the project.`,
                );
            }
        }
    }
    return errors;
}

export function validateTimedMetrics(
    metrics,
    { workspaceRoot, registry, definitionIds },
) {
    const errors = [];
    for (const { key, projectIdField } of TIMED_METRICS) {
        if (key in metrics) {
            errors.push(
                ...validateTimedMetric(metrics[key], key, {
                    workspaceRoot,
                    registry,
                    definitionIds,
                    projectIdField,
                }),
            );
        }
    }
    return errors;
}
