import { isRecord } from "../../shared/validation/validation.mjs";
import {
    fileExists as workspaceFileExists,
    readJsonFile,
    releaseFileExists as workspaceReleaseFileExists,
} from "../support/workspace.mjs";
import {
    validateApprovedProjects,
    validateEvidenceEntries,
    validateGateEntries,
    validateProductionOnboarding,
    validateProductionSupport,
    validateRequiredGateDeclarations,
    validateRequiredGateEvidence,
} from "./launch-rules.mjs";

const RECORD_PATH = "configuration/launch-gates.json";

export function validateLaunchGatesRecord(
    record,
    {
        workspaceRoot,
        registry,
        fileExists = workspaceFileExists,
        releaseFileExists = workspaceReleaseFileExists,
    } = {},
) {
    if (!isRecord(record))
        return ["Launch gates record must be a JSON object."];
    const errors = [];
    if (record.schemaVersion !== 1) errors.push("schemaVersion must be 1.");
    const onboarding = validateProductionOnboarding(
        record.productionOnboarding,
    );
    errors.push(...onboarding.errors);
    const root = workspaceRoot ?? ".";
    const gateResult = validateGateEntries(record.gates, {
        workspaceRoot: root,
        fileExists,
    });
    errors.push(...gateResult.errors);
    errors.push(
        ...validateRequiredGateDeclarations(
            onboarding.requiredGates,
            record.gates,
            gateResult.gateIds,
        ),
    );
    const evidenceResult = validateEvidenceEntries(record.pilotEvidence, {
        gateIds: gateResult.gateIds,
        workspaceRoot: root,
        registry,
        fileExists,
        releaseFileExists,
    });
    errors.push(...evidenceResult.errors);
    errors.push(
        ...validateRequiredGateEvidence(
            onboarding.requiredGates,
            evidenceResult.passedGates,
        ),
    );
    errors.push(
        ...validateApprovedProjects(onboarding.approvedProjects, {
            requiredGates: onboarding.requiredGates,
            passedGates: evidenceResult.passedGates,
            registry,
        }),
    );
    errors.push(
        ...validateProductionSupport(registry, onboarding.approvedProjects),
    );
    return errors;
}

export function readLaunchGates(workspaceRoot, { registry } = {}) {
    const result = readJsonFile(workspaceRoot, RECORD_PATH);
    if (result.errors.length > 0) {
        return { launchGates: undefined, errors: result.errors };
    }
    return {
        launchGates: result.value,
        errors: validateLaunchGatesRecord(result.value, {
            workspaceRoot,
            registry,
        }).map((error) => `${RECORD_PATH}: ${error}`),
    };
}
