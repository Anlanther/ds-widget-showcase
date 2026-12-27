import { isNonEmptyString, isRecord } from "../../shared/validation/validation.mjs";

const KEBAB_CASE = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export function validateGateEntry(
    gate,
    index,
    seenGateIds,
    { workspaceRoot, fileExists },
) {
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

export function validateRequiredGateDeclarations(
    requiredGates,
    gates,
    gateIds,
) {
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
    const errors = [];
    for (const gateId of requiredGates) {
        if (!passedGates.has(gateId)) {
            errors.push(
                `required launch gate "${gateId}" has no passed pilot evidence.`,
            );
        }
    }
    return errors;
}
