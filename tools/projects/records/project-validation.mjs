import fs from "node:fs";
import path from "node:path";
import { isNonEmptyString, isRecord } from "../../shared/validation/validation.mjs";
import { DOMAIN_ID_SET } from "../domains/domain-groups.mjs";
import { validateTeamList } from "../ownership/ownership.mjs";
import { isKebabCase } from "../support/workspace.mjs";
const ENVIRONMENT_PATTERN = /^[a-z][a-z0-9-]*$/;
export const SUITE_CONFIGS = new Set([
    "root",
    "release",
    "deployment",
    "storybook",
]);
export const SUITE_TIERS = new Set([
    "impacted",
    "visual",
    "release",
    "nightly",
]);
function validateSuites(e2eSuites, workspaceRoot, errors) {
    if (!Array.isArray(e2eSuites)) {
        errors.push("e2eSuites must be an array of structured suite entries.");
        return;
    }
    const seen = new Set();
    e2eSuites.forEach((suite, index) => {
        const label = `e2eSuites[${index}]`;
        if (!isRecord(suite)) {
            errors.push(`${label} must be an object.`);
            return;
        }
        if (!isNonEmptyString(suite.suiteId) || !isKebabCase(suite.suiteId)) {
            errors.push(`${label}.suiteId must be a kebab-case string.`);
        } else if (seen.has(suite.suiteId)) {
            errors.push(`${label}.suiteId "${suite.suiteId}" is duplicated in this record.`);
        } else {
            seen.add(suite.suiteId);
        }
        const { specs } = suite;
        if (!Array.isArray(specs) || specs.length === 0 || !specs.every(isNonEmptyString)) {
            errors.push(`${label}.specs must be a non-empty array of spec paths.`);
        } else {
            for (const spec of specs) {
                if (!fs.existsSync(path.join(workspaceRoot, spec))) {
                    errors.push(`${label}.specs entry "${spec}" does not exist.`);
                }
            }
        }
        if (!SUITE_CONFIGS.has(suite.config)) {
            errors.push(`${label}.config must be one of ${[...SUITE_CONFIGS].join(", ")}.`);
        }
        if (!SUITE_TIERS.has(suite.tier)) {
            errors.push(`${label}.tier must be one of ${[...SUITE_TIERS].join(", ")}.`);
        }
        if (suite.integration !== undefined && typeof suite.integration !== "boolean") {
            errors.push(`${label}.integration must be a boolean.`);
        }
    });
}
export function validateProjectRecord(record, fileName, workspaceRoot) {
    if (!isRecord(record)) {
        return ["Project record must be a JSON object."];
    }
    const errors = [];
    if (record.schemaVersion !== 1) errors.push("schemaVersion must be 1.");
    const { projectId, domainId } = record;
    if (!isNonEmptyString(projectId) || !isKebabCase(projectId)) {
        errors.push("projectId must be a kebab-case string.");
    } else if (fileName !== `${projectId}.json`) {
        errors.push(`fileName must be ${projectId}.json.`);
    }
    if (!isNonEmptyString(domainId) || !DOMAIN_ID_SET.has(domainId)) {
        errors.push("domainId must be a known domain identifier.");
    }
    if (record.description !== undefined && typeof record.description !== "string") {
        errors.push("description must be a string.");
    }
    errors.push(...validateTeamList(record.maintainers, "maintainers"));
    errors.push(...validateTeamList(record.reviewers, "reviewers"));
    const environments = record.supportedEnvironments;
    let environmentList = [];
    if (
        !Array.isArray(environments) ||
        environments.length === 0 ||
        !environments.every(
            (environment) =>
                typeof environment === "string" &&
                ENVIRONMENT_PATTERN.test(environment),
        )
    ) {
        errors.push("supportedEnvironments must be a non-empty array of environment names.");
    } else if (new Set(environments).size !== environments.length) {
        errors.push("supportedEnvironments must not contain duplicates.");
    } else {
        environmentList = environments;
    }
    const approvers = record.releaseApprovers;
    if (!isRecord(approvers)) {
        errors.push("releaseApprovers must map every supported environment to approver team IDs.");
    } else {
        for (const environment of environmentList) {
            errors.push(...validateTeamList(approvers[environment], `releaseApprovers.${environment}`));
        }
        for (const environment of Object.keys(approvers)) {
            if (!environmentList.includes(environment)) {
                errors.push(`releaseApprovers.${environment} is not listed in supportedEnvironments.`);
            }
        }
    }
    if (record.integrationSuites !== undefined) {
        errors.push("integrationSuites is replaced by structured e2eSuites entries.");
    }
    validateSuites(record.e2eSuites, workspaceRoot, errors);
    if (!isNonEmptyString(record.supportRunbook)) {
        errors.push("supportRunbook must be a non-empty path.");
    } else if (!fs.existsSync(path.join(workspaceRoot, record.supportRunbook))) {
        errors.push(`supportRunbook "${record.supportRunbook}" does not exist.`);
    }
    errors.push(...validateSharedPackages(record.sharedPackages, workspaceRoot));
    return errors;
}
export function validateSharedPackages(value, workspaceRoot) {
    if (value === undefined) return [];
    if (!Array.isArray(value)) return ["sharedPackages must be an array when present."];
    const errors = [];
    value.forEach((entry, index) => {
        const label = `sharedPackages[${index}]`;
        if (!isRecord(entry)) {
            errors.push(`${label} must be an object.`);
            return;
        }
        if (!isNonEmptyString(entry.package)) {
            errors.push(`${label}.package must be a package name.`);
        }
        const packagePath = entry.path;
        if (!isNonEmptyString(packagePath)) {
            errors.push(`${label}.path must be a workspace path.`);
        } else if (!fs.existsSync(path.join(workspaceRoot, packagePath, "project.json"))) {
            errors.push(`${label}.path "${packagePath}" must contain a project.json file.`);
        } else {
            const manifestPath = path.join(workspaceRoot, packagePath, "package.json");
            if (fs.existsSync(manifestPath)) {
                try {
                    const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
                    if (isNonEmptyString(entry.package) && manifest.name !== entry.package) {
                        errors.push(
                            `${label}.package "${entry.package}" must match package.json name "${manifest.name}".`,
                        );
                    }
                } catch (error) {
                    errors.push(
                        `${label}.path package.json is not valid JSON: ${error instanceof Error ? error.message : String(error)}`,
                    );
                }
            }
        }
        errors.push(...validateTeamList(entry.maintainers, `${label}.maintainers`));
        errors.push(...validateTeamList(entry.reviewers, `${label}.reviewers`));
        const consumers = entry.supportedConsumers;
        if (
            !Array.isArray(consumers) ||
            consumers.length === 0 ||
            !consumers.every((consumer) => isKebabCase(consumer))
        ) {
            errors.push(`${label}.supportedConsumers must be a non-empty array of registered project IDs.`);
        } else if (new Set(consumers).size !== consumers.length) {
            errors.push(`${label}.supportedConsumers must not contain duplicates.`);
        }
        if (!isNonEmptyString(entry.compatibilityWindow)) {
            errors.push(`${label}.compatibilityWindow must describe the supported compatibility window.`);
        }
        const validation = entry.consumerValidation;
        if (
            !Array.isArray(validation) ||
            validation.length === 0 ||
            !validation.every(isNonEmptyString)
        ) {
            errors.push(`${label}.consumerValidation must be a non-empty array of consumer build or test commands.`);
        }
        const suites = entry.consumerSuites;
        if (!Array.isArray(suites) || !suites.every(isNonEmptyString)) {
            errors.push(`${label}.consumerSuites must be an array of spec paths.`);
        } else {
            for (const spec of suites) {
                if (!fs.existsSync(path.join(workspaceRoot, spec))) {
                    errors.push(`${label}.consumerSuites entry "${spec}" does not exist.`);
                }
            }
        }
    });
    return errors;
}
export function validateSharedPackageRegistry(registry) {
    const errors = [];
    const seenPackages = new Map();
    const seenPaths = new Map();
    const suiteOwners = new Map();
    for (const record of registry.values()) {
        for (const suite of record.e2eSuites ?? []) {
            for (const spec of suite.specs ?? []) {
                const owners = suiteOwners.get(spec) ?? new Set();
                owners.add(record.projectId);
                suiteOwners.set(spec, owners);
            }
        }
    }
    for (const record of registry.values()) {
        for (const sharedPackage of record.sharedPackages ?? []) {
            const file = `configuration/projects/${record.projectId}.json`;
            if (seenPackages.has(sharedPackage.package)) {
                errors.push(
                    `${file}: shared package "${sharedPackage.package}" is also declared by ${seenPackages.get(sharedPackage.package)}.`,
                );
            } else {
                seenPackages.set(sharedPackage.package, record.projectId);
            }
            if (seenPaths.has(sharedPackage.path)) {
                errors.push(
                    `${file}: shared package path "${sharedPackage.path}" is also declared by ${seenPaths.get(sharedPackage.path)}.`,
                );
            } else {
                seenPaths.set(sharedPackage.path, record.projectId);
            }
            for (const consumer of sharedPackage.supportedConsumers) {
                if (!registry.has(consumer)) {
                    errors.push(
                        `${file}: shared package "${sharedPackage.package}" lists unregistered supported consumer "${consumer}".`,
                    );
                }
            }
            for (const spec of sharedPackage.consumerSuites ?? []) {
                if (typeof spec !== "string") continue;
                const owners = suiteOwners.get(spec) ?? new Set();
                if (
                    ![...owners].some((owner) =>
                        sharedPackage.supportedConsumers.includes(owner),
                    )
                ) {
                    errors.push(
                        `${file}: shared package "${sharedPackage.package}" consumer suite "${spec}" is not owned by a supported consumer.`,
                    );
                }
            }
        }
    }
    return errors;
}
