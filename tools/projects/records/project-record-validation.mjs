import fs from "node:fs";
import path from "node:path";
import { DOMAIN_ID_SET } from "../domains.mjs";
import { isNonEmptyString, isRecord } from "../../shared/validation/validation.mjs";
import { validateTeamList } from "../ownership/team-validation.mjs";
import { validateSharedPackages } from "./shared-package-validation.mjs";

const ENVIRONMENT_PATTERN = /^[a-z][a-z0-9-]*$/;
const KEBAB_CASE = /^[a-z0-9]+(-[a-z0-9]+)*$/;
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
    if (record["integrationSuites"] !== undefined) {
        errors.push(
            "integrationSuites is replaced by structured e2eSuites entries.",
        );
    }
    const e2eSuites = record["e2eSuites"];
    if (!Array.isArray(e2eSuites)) {
        errors.push("e2eSuites must be an array of structured suite entries.");
    } else {
        const seenSuiteIds = new Set();
        e2eSuites.forEach((suite, index) => {
            const label = `e2eSuites[${index}]`;
            if (!isRecord(suite)) {
                errors.push(`${label} must be an object.`);
                return;
            }
            const suiteId = suite["suiteId"];
            if (!isNonEmptyString(suiteId) || !KEBAB_CASE.test(suiteId)) {
                errors.push(`${label}.suiteId must be a kebab-case string.`);
            } else if (seenSuiteIds.has(suiteId)) {
                errors.push(
                    `${label}.suiteId "${suiteId}" is duplicated in this record.`,
                );
            } else {
                seenSuiteIds.add(suiteId);
            }
            const specs = suite["specs"];
            if (
                !Array.isArray(specs) ||
                specs.length === 0 ||
                !specs.every(isNonEmptyString)
            ) {
                errors.push(
                    `${label}.specs must be a non-empty array of spec paths.`,
                );
            } else {
                for (const spec of specs) {
                    if (!fs.existsSync(path.join(workspaceRoot, spec))) {
                        errors.push(
                            `${label}.specs entry "${spec}" does not exist.`,
                        );
                    }
                }
            }
            if (!SUITE_CONFIGS.has(suite["config"])) {
                errors.push(
                    `${label}.config must be one of ${[...SUITE_CONFIGS].join(", ")}.`,
                );
            }
            if (!SUITE_TIERS.has(suite["tier"])) {
                errors.push(
                    `${label}.tier must be one of ${[...SUITE_TIERS].join(", ")}.`,
                );
            }
            if (
                suite["integration"] !== undefined &&
                typeof suite["integration"] !== "boolean"
            ) {
                errors.push(`${label}.integration must be a boolean.`);
            }
        });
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
