import { isNonEmptyString, isRecord } from "../../shared/validation/validation.mjs";

export function validateProductionOnboarding(productionOnboarding) {
    const errors = [];
    let requiredGates = [];
    let approvedProjects = [];
    if (!isRecord(productionOnboarding)) {
        errors.push("productionOnboarding must be an object.");
    } else {
        const rawRequired = productionOnboarding["requiredGates"];
        if (
            !Array.isArray(rawRequired) ||
            rawRequired.length === 0 ||
            !rawRequired.every(isNonEmptyString)
        ) {
            errors.push(
                "productionOnboarding.requiredGates must be a non-empty array of gate IDs.",
            );
        } else if (new Set(rawRequired).size !== rawRequired.length) {
            errors.push(
                "productionOnboarding.requiredGates must not contain duplicates.",
            );
        } else {
            requiredGates = rawRequired;
        }
        const rawApproved = productionOnboarding["approvedProjects"];
        if (
            !Array.isArray(rawApproved) ||
            !rawApproved.every(isNonEmptyString)
        ) {
            errors.push(
                "productionOnboarding.approvedProjects must be an array of project IDs.",
            );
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
    const approvedSet = new Set(approvedProjects);
    if (approvedSet.size === 0) {
        return errors;
    }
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
    const errors = [];
    if (!registry) {
        return errors;
    }
    const approvedSet = new Set(approvedProjects);
    for (const project of registry.values()) {
        if (
            project.supportedEnvironments.includes("production") &&
            !approvedSet.has(project.projectId)
        ) {
            errors.push(
                `project "${project.projectId}" declares production support but is not approved in configuration/launch-gates.json productionOnboarding.approvedProjects.`,
            );
        }
    }
    return errors;
}
