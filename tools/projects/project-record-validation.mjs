import fs from "node:fs";
import path from "node:path";
import { DOMAIN_ID_SET } from "./domains.mjs";
import { isNonEmptyString, isRecord } from "./validation-primitives.mjs";
import { validateTeamList } from "./team-validation.mjs";
import { validateSharedPackages } from "./shared-package-validation.mjs";

const ENVIRONMENT_PATTERN = /^[a-z][a-z0-9-]*$/;
const KEBAB_CASE = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export function validateProjectRecord(record, fileName, workspaceRoot) {
    const errors = [];
    if (!isRecord(record)) {
        return ["Project record must be a JSON object."];
    }
    if (record["schemaVersion"] !== 1) {
        errors.push("schemaVersion must be 1.");
    }
    const projectId = record["projectId"];
    if (!isNonEmptyString(projectId) || !KEBAB_CASE.test(projectId)) {
        errors.push("projectId must be a kebab-case string.");
    } else if (fileName !== `${projectId}.json`) {
        errors.push(`fileName must be ${projectId}.json.`);
    }
    if (
        !isNonEmptyString(record["domainId"]) ||
        !DOMAIN_ID_SET.has(record["domainId"])
    ) {
        errors.push("domainId must be a known domain identifier.");
    }
    if (
        record["description"] !== undefined &&
        typeof record["description"] !== "string"
    ) {
        errors.push("description must be a string.");
    }
    errors.push(...validateTeamList(record["maintainers"], "maintainers"));
    errors.push(...validateTeamList(record["reviewers"], "reviewers"));
    const supportedEnvironments = record["supportedEnvironments"];
    let environmentList = [];
    if (
        !Array.isArray(supportedEnvironments) ||
        supportedEnvironments.length === 0 ||
        !supportedEnvironments.every(
            (environment) =>
                typeof environment === "string" &&
                ENVIRONMENT_PATTERN.test(environment),
        )
    ) {
        errors.push(
            "supportedEnvironments must be a non-empty array of environment names.",
        );
    } else if (
        new Set(supportedEnvironments).size !== supportedEnvironments.length
    ) {
        errors.push("supportedEnvironments must not contain duplicates.");
    } else {
        environmentList = supportedEnvironments;
    }
    const releaseApprovers = record["releaseApprovers"];
    if (!isRecord(releaseApprovers)) {
        errors.push(
            "releaseApprovers must map every supported environment to approver team IDs.",
        );
    } else {
        for (const environment of environmentList) {
            errors.push(
                ...validateTeamList(
                    releaseApprovers[environment],
                    `releaseApprovers.${environment}`,
                ),
            );
        }
        for (const environment of Object.keys(releaseApprovers)) {
            if (!environmentList.includes(environment)) {
                errors.push(
                    `releaseApprovers.${environment} is not listed in supportedEnvironments.`,
                );
            }
        }
    }
    const integrationSuites = record["integrationSuites"];
    if (
        !Array.isArray(integrationSuites) ||
        !integrationSuites.every(isNonEmptyString)
    ) {
        errors.push("integrationSuites must be an array of suite paths.");
    } else {
        for (const suite of integrationSuites) {
            if (!fs.existsSync(path.join(workspaceRoot, suite))) {
                errors.push(
                    `integrationSuites entry "${suite}" does not exist.`,
                );
            }
        }
    }
    const supportRunbook = record["supportRunbook"];
    if (!isNonEmptyString(supportRunbook)) {
        errors.push("supportRunbook must be a non-empty path.");
    } else if (!fs.existsSync(path.join(workspaceRoot, supportRunbook))) {
        errors.push(`supportRunbook "${supportRunbook}" does not exist.`);
    }
    errors.push(
        ...validateSharedPackages(record["sharedPackages"], workspaceRoot),
    );
    return errors;
}
