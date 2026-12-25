import fs from "node:fs";
import path from "node:path";
import { DateService } from "../date-service.mjs";
import { isNonEmptyString, isRecord } from "./validation-primitives.mjs";

const KEBAB_CASE = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const EVIDENCE_STATUSES = new Set(["passed", "failed", "pending"]);

function fileExists(workspaceRoot, relativePath) {
    return (
        isNonEmptyString(relativePath) &&
        fs.existsSync(path.join(workspaceRoot, relativePath))
    );
}

function releaseFileExists(workspaceRoot, projectId, releaseId) {
    return (
        isNonEmptyString(projectId) &&
        isNonEmptyString(releaseId) &&
        fileExists(
            workspaceRoot,
            `configuration/releases/${projectId}/${releaseId}.json`,
        )
    );
}

function validateGate(gate, index, seenGateIds, workspaceRoot) {
    const errors = [];
    const prefix = `gates[${index}]`;
    if (!isRecord(gate)) {
        return [`${prefix} must be an object.`];
    }
    const id = gate["id"];
    if (!isNonEmptyString(id) || !KEBAB_CASE.test(id)) {
        errors.push(`${prefix}.id must be a kebab-case string.`);
    } else if (seenGateIds.has(id)) {
        errors.push(`${prefix}.id "${id}" must be unique.`);
    } else {
        seenGateIds.add(id);
    }
    if (!isNonEmptyString(gate["description"])) {
        errors.push(`${prefix}.description must be a non-empty string.`);
    }
    if (!fileExists(workspaceRoot, gate["suite"])) {
        errors.push(`${prefix}.suite must reference an existing test suite.`);
    }
    if (!isNonEmptyString(gate["command"])) {
        errors.push(`${prefix}.command must be a non-empty string.`);
    }
    return errors;
}

function validateEvidence(
    evidence,
    index,
    gateIds,
    workspaceRoot,
    registry,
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
    if (
        !isNonEmptyString(recordedAt) ||
        !DateService.isValid(recordedAt)
    ) {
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
                if (
                    !releaseFileExists(workspaceRoot, projectId, releaseId)
                ) {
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

export function validateLaunchGatesRecord(
    record,
    { workspaceRoot, registry } = {},
) {
    const errors = [];
    if (!isRecord(record)) {
        return ["Launch gates record must be a JSON object."];
    }
    if (record["schemaVersion"] !== 1) {
        errors.push("schemaVersion must be 1.");
    }
    const productionOnboarding = record["productionOnboarding"];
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
    const gates = record["gates"];
    const gateIds = new Set();
    if (!Array.isArray(gates) || gates.length === 0) {
        errors.push("gates must be a non-empty array.");
    } else {
        gates.forEach((gate, index) => {
            errors.push(
                ...validateGate(gate, index, gateIds, workspaceRoot ?? "."),
            );
        });
    }
    for (const gateId of requiredGates) {
        if (gates && !gateIds.has(gateId)) {
            errors.push(
                `productionOnboarding.requiredGates entry "${gateId}" is not declared in gates.`,
            );
        }
    }
    const evidenceList = record["pilotEvidence"];
    const passedGates = new Set();
    if (!Array.isArray(evidenceList) || evidenceList.length === 0) {
        errors.push("pilotEvidence must be a non-empty array.");
    } else {
        evidenceList.forEach((evidence, index) => {
            errors.push(
                ...validateEvidence(
                    evidence,
                    index,
                    gateIds,
                    workspaceRoot ?? ".",
                    registry,
                ),
            );
            if (
                isRecord(evidence) &&
                isNonEmptyString(evidence["gate"]) &&
                evidence["status"] === "passed"
            ) {
                passedGates.add(evidence["gate"]);
            }
        });
    }
    for (const gateId of requiredGates) {
        if (!passedGates.has(gateId)) {
            errors.push(
                `required launch gate "${gateId}" has no passed pilot evidence.`,
            );
        }
    }
    const approvedSet = new Set(approvedProjects);
    if (approvedSet.size > 0) {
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
            if (
                project &&
                !(project.releaseApprovers?.production?.length > 0)
            ) {
                errors.push(
                    `productionOnboarding.approvedProjects entry "${projectId}" requires explicit production release approvers.`,
                );
            }
        }
    }
    if (registry) {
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
    }
    return errors;
}

export function readLaunchGates(
    workspaceRoot,
    { registry } = {},
) {
    const filePath = path.join(
        workspaceRoot,
        "configuration",
        "launch-gates.json",
    );
    if (!fs.existsSync(filePath)) {
        return {
            launchGates: undefined,
            errors: ["configuration/launch-gates.json is missing."],
        };
    }
    let launchGates;
    try {
        launchGates = JSON.parse(fs.readFileSync(filePath, "utf8"));
    } catch (error) {
        return {
            launchGates: undefined,
            errors: [
                `configuration/launch-gates.json is not valid JSON: ${error instanceof Error ? error.message : String(error)}`,
            ],
        };
    }
    return {
        launchGates,
        errors: validateLaunchGatesRecord(launchGates, {
            workspaceRoot,
            registry,
        }).map((error) => `configuration/launch-gates.json: ${error}`),
    };
}
