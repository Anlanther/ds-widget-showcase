import fs from "node:fs";
import path from "node:path";
import { isRecord } from "../../shared/validation/validation.mjs";
import {
    validateGateEntries,
    validateRequiredGateDeclarations,
    validateRequiredGateEvidence,
} from "./launch-gate-rules.mjs";
import { validateEvidenceEntries } from "./launch-evidence-rules.mjs";
import {
    validateApprovedProjects,
    validateProductionOnboarding,
    validateProductionSupport,
} from "./production-onboarding-rules.mjs";
import {
    fileExists as workspaceFileExists,
    releaseFileExists as workspaceReleaseFileExists,
} from "../records/release-paths.mjs";

export function validateLaunchGatesRecord(
    record,
    {
        workspaceRoot,
        registry,
        fileExists = workspaceFileExists,
        releaseFileExists = workspaceReleaseFileExists,
    } = {},
) {
    if (!isRecord(record)) {
        return ["Launch gates record must be a JSON object."];
    }
    const errors = [];
    if (record["schemaVersion"] !== 1) {
        errors.push("schemaVersion must be 1.");
    }
    const onboarding = validateProductionOnboarding(
        record["productionOnboarding"],
    );
    errors.push(...onboarding.errors);
    const root = workspaceRoot ?? ".";
    const gateResult = validateGateEntries(record["gates"], {
        workspaceRoot: root,
        fileExists,
    });
    errors.push(...gateResult.errors);
    errors.push(
        ...validateRequiredGateDeclarations(
            onboarding.requiredGates,
            record["gates"],
            gateResult.gateIds,
        ),
    );
    const evidenceResult = validateEvidenceEntries(record["pilotEvidence"], {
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
