import { DateService } from "../../date-service.mjs";
import { isNonEmptyString, isRecord } from "../../shared/validation/validation.mjs";

const EVIDENCE_STATUSES = new Set(["passed", "failed", "pending"]);

export function validateEvidenceEntry(
    evidence,
    index,
    { gateIds, workspaceRoot, registry, fileExists, releaseFileExists },
) {
    const errors = [];
    const prefix = `pilotEvidence[${index}]`;
    if (!isRecord(evidence)) {
        return [`${prefix} must be an object.`];
    }
    if (!isNonEmptyString(evidence["gate"]) || !gateIds.has(evidence["gate"])) {
        errors.push(`${prefix}.gate must reference a declared gate.`);
    }
    if (
        !isNonEmptyString(evidence["status"]) ||
        !EVIDENCE_STATUSES.has(evidence["status"])
    ) {
        errors.push(
            `${prefix}.status must be one of passed, failed or pending.`,
        );
    }
    if (!fileExists(workspaceRoot, evidence["suite"])) {
        errors.push(`${prefix}.suite must reference an existing test suite.`);
    }
    if (!isNonEmptyString(evidence["command"])) {
        errors.push(`${prefix}.command must be a non-empty string.`);
    }
    const recordedAt = evidence["recordedAt"];
    if (!isNonEmptyString(recordedAt) || !DateService.isValid(recordedAt)) {
        errors.push(`${prefix}.recordedAt must be a valid date string.`);
    }
    const workflowId = evidence["workflowId"];
    if (
        workflowId !== undefined &&
        (!isNonEmptyString(workflowId) ||
            !fileExists(
                workspaceRoot,
                `configuration/apps/${workflowId}/composition.json`,
            ))
    ) {
        errors.push(
            `${prefix}.workflowId must reference an existing composition fixture.`,
        );
    }
    const projectIds = evidence["projectIds"];
    if (projectIds !== undefined) {
        if (
            !Array.isArray(projectIds) ||
            projectIds.length === 0 ||
            !projectIds.every(isNonEmptyString)
        ) {
            errors.push(
                `${prefix}.projectIds must be a non-empty array of project IDs.`,
            );
        } else if (registry) {
            for (const projectId of projectIds) {
                if (!registry.has(projectId)) {
                    errors.push(
                        `${prefix}.projectIds entry "${projectId}" is not registered.`,
                    );
                }
            }
        }
    }
    const projectId = evidence["projectId"];
    if (projectId !== undefined) {
        if (!isNonEmptyString(projectId)) {
            errors.push(`${prefix}.projectId must be a non-empty string.`);
        } else {
            if (registry && !registry.has(projectId)) {
                errors.push(
                    `${prefix}.projectId "${projectId}" is not registered.`,
                );
            }
            for (const field of ["fromReleaseId", "toReleaseId"]) {
                const releaseId = evidence[field];
                if (releaseId === undefined) {
                    continue;
                }
                if (!releaseFileExists(workspaceRoot, projectId, releaseId)) {
                    errors.push(
                        `${prefix}.${field} must reference an existing release descriptor for "${projectId}".`,
                    );
                }
            }
        }
    }
    const unaffectedProjectId = evidence["unaffectedProjectId"];
    if (unaffectedProjectId !== undefined) {
        if (
            !isNonEmptyString(unaffectedProjectId) ||
            (registry && !registry.has(unaffectedProjectId))
        ) {
            errors.push(
                `${prefix}.unaffectedProjectId must reference a registered project.`,
            );
        } else if (evidence["unaffectedReleaseId"] !== undefined) {
            if (
                !releaseFileExists(
                    workspaceRoot,
                    unaffectedProjectId,
                    evidence["unaffectedReleaseId"],
                )
            ) {
                errors.push(
                    `${prefix}.unaffectedReleaseId must reference an existing release descriptor for "${unaffectedProjectId}".`,
                );
            }
        }
    }
    return errors;
}

export function validateEvidenceEntries(evidenceList, deps) {
    const passedGates = new Set();
    if (!Array.isArray(evidenceList) || evidenceList.length === 0) {
        return {
            passedGates,
            errors: ["pilotEvidence must be a non-empty array."],
        };
    }
    const errors = [];
    evidenceList.forEach((evidence, index) => {
        errors.push(...validateEvidenceEntry(evidence, index, deps));
        if (
            isRecord(evidence) &&
            isNonEmptyString(evidence["gate"]) &&
            evidence["status"] === "passed"
        ) {
            passedGates.add(evidence["gate"]);
        }
    });
    return { passedGates, errors };
}
