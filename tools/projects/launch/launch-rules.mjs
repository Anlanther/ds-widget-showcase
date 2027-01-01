import { DateService } from "../../date-service.mjs";
import { isNonEmptyString, isRecord } from "../../shared/validation/validation.mjs";
import { isKebabCase } from "../support/workspace.mjs";
const EVIDENCE_STATUSES = new Set(["passed", "failed", "pending"]);
export function validateGateEntry(gate, index, seenGateIds, { workspaceRoot, fileExists }) {
    const prefix = `gates[${index}]`;
    if (!isRecord(gate)) return [`${prefix} must be an object.`];
    const errors = [];
    if (!isNonEmptyString(gate.id) || !isKebabCase(gate.id)) {
        errors.push(`${prefix}.id must be a kebab-case string.`);
    } else if (seenGateIds.has(gate.id)) {
        errors.push(`${prefix}.id "${gate.id}" must be unique.`);
    } else {
        seenGateIds.add(gate.id);
    }
    if (!isNonEmptyString(gate.description)) {
        errors.push(`${prefix}.description must be a non-empty string.`);
    }
    if (!fileExists(workspaceRoot, gate.suite)) {
        errors.push(`${prefix}.suite must reference an existing test suite.`);
    }
    if (!isNonEmptyString(gate.command)) {
        errors.push(`${prefix}.command must be a non-empty string.`);
    }
    return errors;
}
export function validateGateEntries(gates, deps) {
    const gateIds = new Set();
    if (!Array.isArray(gates) || gates.length === 0) {
        return { gateIds, errors: ["gates must be a non-empty array."] };
    }
    const errors = [];
    gates.forEach((gate, index) => {
        errors.push(...validateGateEntry(gate, index, gateIds, deps));
    });
    return { gateIds, errors };
}
export function validateRequiredGateDeclarations(requiredGates, gates, gateIds) {
    const errors = [];
    for (const gateId of requiredGates) {
        if (gates && !gateIds.has(gateId)) {
            errors.push(
                `productionOnboarding.requiredGates entry "${gateId}" is not declared in gates.`,
            );
        }
    }
    return errors;
}
export function validateRequiredGateEvidence(requiredGates, passedGates) {
    return requiredGates
        .filter((gateId) => !passedGates.has(gateId))
        .map((gateId) => `required launch gate "${gateId}" has no passed pilot evidence.`);
}
export function validateEvidenceEntry(
    evidence,
    index,
    { gateIds, workspaceRoot, registry, fileExists, releaseFileExists },
) {
    const prefix = `pilotEvidence[${index}]`;
    if (!isRecord(evidence)) return [`${prefix} must be an object.`];
    const errors = [];
    if (!isNonEmptyString(evidence.gate) || !gateIds.has(evidence.gate)) {
        errors.push(`${prefix}.gate must reference a declared gate.`);
    }
    if (!isNonEmptyString(evidence.status) || !EVIDENCE_STATUSES.has(evidence.status)) {
        errors.push(`${prefix}.status must be one of passed, failed or pending.`);
    }
    if (!fileExists(workspaceRoot, evidence.suite)) {
        errors.push(`${prefix}.suite must reference an existing test suite.`);
    }
    if (!isNonEmptyString(evidence.command)) {
        errors.push(`${prefix}.command must be a non-empty string.`);
    }
    if (!isNonEmptyString(evidence.recordedAt) || !DateService.isValid(evidence.recordedAt)) {
        errors.push(`${prefix}.recordedAt must be a valid date string.`);
    }
    if (
        evidence.appId !== undefined &&
        (!isNonEmptyString(evidence.appId) ||
            !fileExists(workspaceRoot, `configuration/apps/${evidence.appId}/app.json`))
    ) {
        errors.push(`${prefix}.appId must reference an existing app fixture.`);
    }
    if (evidence.projectIds !== undefined) {
        if (
            !Array.isArray(evidence.projectIds) ||
            evidence.projectIds.length === 0 ||
            !evidence.projectIds.every(isNonEmptyString)
        ) {
            errors.push(`${prefix}.projectIds must be a non-empty array of project IDs.`);
        } else if (registry) {
            for (const projectId of evidence.projectIds) {
                if (!registry.has(projectId)) {
                    errors.push(
                        `${prefix}.projectIds entry "${projectId}" is not registered.`,
                    );
                }
            }
        }
    }
    if (evidence.projectId !== undefined) {
        if (!isNonEmptyString(evidence.projectId)) {
            errors.push(`${prefix}.projectId must be a non-empty string.`);
        } else {
            if (registry && !registry.has(evidence.projectId)) {
                errors.push(`${prefix}.projectId "${evidence.projectId}" is not registered.`);
            }
            for (const field of ["fromReleaseId", "toReleaseId"]) {
                const releaseId = evidence[field];
                if (
                    releaseId !== undefined &&
                    !releaseFileExists(workspaceRoot, evidence.projectId, releaseId)
                ) {
                    errors.push(
                        `${prefix}.${field} must reference an existing release descriptor for "${evidence.projectId}".`,
                    );
                }
            }
        }
    }
    if (evidence.unaffectedProjectId !== undefined) {
        if (
            !isNonEmptyString(evidence.unaffectedProjectId) ||
            (registry && !registry.has(evidence.unaffectedProjectId))
        ) {
            errors.push(
                `${prefix}.unaffectedProjectId must reference a registered project.`,
            );
        } else if (evidence.unaffectedReleaseId !== undefined) {
            if (
                !releaseFileExists(
                    workspaceRoot,
                    evidence.unaffectedProjectId,
                    evidence.unaffectedReleaseId,
                )
            ) {
                errors.push(
                    `${prefix}.unaffectedReleaseId must reference an existing release descriptor for "${evidence.unaffectedProjectId}".`,
                );
            }
        }
    }
    return errors;
}
export function validateEvidenceEntries(evidenceList, deps) {
    const passedGates = new Set();
    if (!Array.isArray(evidenceList) || evidenceList.length === 0) {
        return { passedGates, errors: ["pilotEvidence must be a non-empty array."] };
    }
    const errors = [];
    evidenceList.forEach((evidence, index) => {
        errors.push(...validateEvidenceEntry(evidence, index, deps));
        if (
            isRecord(evidence) &&
            isNonEmptyString(evidence.gate) &&
            evidence.status === "passed"
        ) {
            passedGates.add(evidence.gate);
        }
    });
    return { passedGates, errors };
}
export function validateProductionOnboarding(productionOnboarding) {
    const errors = [];
    let requiredGates = [];
    let approvedProjects = [];
    if (!isRecord(productionOnboarding)) {
        errors.push("productionOnboarding must be an object.");
    } else {
        const rawRequired = productionOnboarding.requiredGates;
        if (
            !Array.isArray(rawRequired) ||
            rawRequired.length === 0 ||
            !rawRequired.every(isNonEmptyString)
        ) {
            errors.push(
                "productionOnboarding.requiredGates must be a non-empty array of gate IDs.",
            );
        } else if (new Set(rawRequired).size !== rawRequired.length) {
            errors.push("productionOnboarding.requiredGates must not contain duplicates.");
        } else {
            requiredGates = rawRequired;
        }
        const rawApproved = productionOnboarding.approvedProjects;
        if (!Array.isArray(rawApproved) || !rawApproved.every(isNonEmptyString)) {
            errors.push("productionOnboarding.approvedProjects must be an array of project IDs.");
        } else if (new Set(rawApproved).size !== rawApproved.length) {
            errors.push(
                "productionOnboarding.approvedProjects must not contain duplicates.",
            );
        } else {
            approvedProjects = rawApproved;
        }
    }
    return { requiredGates, approvedProjects, errors };
}
export function validateApprovedProjects(
    approvedProjects,
    { requiredGates, passedGates, registry },
) {
    const errors = [];
    if (approvedProjects.length === 0) return errors;
    for (const gateId of requiredGates) {
        if (!passedGates.has(gateId)) {
            errors.push(
                `productionOnboarding.approvedProjects cannot be used while required gate "${gateId}" has no passed evidence.`,
            );
        }
    }
    for (const projectId of approvedProjects) {
        const project = registry?.get(projectId);
        if (registry && !project) {
            errors.push(
                `productionOnboarding.approvedProjects entry "${projectId}" is not registered.`,
            );
            continue;
        }
        if (project && !project.supportedEnvironments.includes("production")) {
            errors.push(
                `productionOnboarding.approvedProjects entry "${projectId}" must declare production in supportedEnvironments.`,
            );
        }
        if (project && !(project.releaseApprovers?.production?.length > 0)) {
            errors.push(
                `productionOnboarding.approvedProjects entry "${projectId}" requires explicit production release approvers.`,
            );
        }
    }
    return errors;
}
export function validateProductionSupport(registry, approvedProjects) {
    if (!registry) return [];
    const approved = new Set(approvedProjects);
    return [...registry.values()]
        .filter(
            (project) =>
                project.supportedEnvironments.includes("production") &&
                !approved.has(project.projectId),
        )
        .map(
            (project) =>
                `project "${project.projectId}" declares production support but is not approved in configuration/launch-gates.json productionOnboarding.approvedProjects.`,
        );
}
