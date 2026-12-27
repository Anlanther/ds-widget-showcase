import path from "node:path";
import { listIntegrationSuitePaths } from "../../projects/project-registry.mjs";
import { isNonEmptyString, isRecord } from "../../shared/validation/validation.mjs";
import {
    BUILD_COMMIT_PATTERN,
    EVIDENCE_STATUSES,
    KEBAB_CASE,
    RELEASE_ID_PATTERN,
} from "./release-constants.mjs";
import { validateWidgetReleaseEntry } from "./widget-release-rules.mjs";

export function validateTestEvidence(
    evidence,
    { registryRecord, workspaceRoot, fileExists },
) {
    const errors = [];
    if (!Array.isArray(evidence) || evidence.length === 0) {
        return [
            "testEvidence must be a non-empty array of passed test evidence.",
        ];
    }
    const suites = new Set();
    evidence.forEach((item, index) => {
        const label = `testEvidence[${index}]`;
        if (!isRecord(item)) {
            errors.push(`${label} must be an object.`);
            return;
        }
        if (!isNonEmptyString(item["suite"])) {
            errors.push(`${label}.suite must be a repository path.`);
        } else {
            suites.add(item["suite"]);
            if (
                workspaceRoot &&
                !fileExists(path.join(workspaceRoot, item["suite"]))
            ) {
                errors.push(
                    `${label}.suite "${item["suite"]}" does not exist.`,
                );
            }
        }
        if (!isNonEmptyString(item["command"])) {
            errors.push(`${label}.command must be a non-empty command.`);
        }
        if (!EVIDENCE_STATUSES.has(item["status"])) {
            errors.push(`${label}.status must be "passed" or "failed".`);
        } else if (item["status"] !== "passed") {
            errors.push(
                `${label} must describe passed evidence before a release can be activated.`,
            );
        }
    });
    if (registryRecord) {
        for (const suite of listIntegrationSuitePaths(registryRecord)) {
            if (!suites.has(suite)) {
                errors.push(
                    `testEvidence must include the registered integration suite "${suite}".`,
                );
            }
        }
    }
    return errors;
}

export function validateReleaseDescriptor(
    descriptor,
    {
        fileName,
        registry,
        inventory,
        hostProfile,
        workspaceRoot,
        fileExists,
    } = {},
) {
    const errors = [];
    if (!isRecord(descriptor)) {
        return ["Release descriptor must be a JSON object."];
    }
    if (descriptor["schemaVersion"] !== 1) {
        errors.push("schemaVersion must be 1.");
    }
    const projectId = descriptor["projectId"];
    if (!isNonEmptyString(projectId) || !KEBAB_CASE.test(projectId)) {
        errors.push("projectId must be a kebab-case string.");
    } else if (registry && !registry.has(projectId)) {
        errors.push(
            `projectId "${projectId}" is not registered in configuration/projects.`,
        );
    }
    const releaseId = descriptor["releaseId"];
    if (!isNonEmptyString(releaseId) || !RELEASE_ID_PATTERN.test(releaseId)) {
        errors.push("releaseId must be a kebab-case identifier.");
    } else if (fileName && fileName !== `${releaseId}.json`) {
        errors.push(`fileName must be ${releaseId}.json.`);
    }
    if (
        !isNonEmptyString(descriptor["buildCommit"]) ||
        !BUILD_COMMIT_PATTERN.test(descriptor["buildCommit"])
    ) {
        errors.push("buildCommit must be a git commit hash.");
    }
    const registryRecord =
        isNonEmptyString(projectId) && registry
            ? registry.get(projectId)
            : undefined;
    errors.push(
        ...validateTestEvidence(descriptor["testEvidence"], {
            registryRecord,
            workspaceRoot,
            fileExists,
        }),
    );
    const widgets = descriptor["widgets"];
    if (!Array.isArray(widgets) || widgets.length === 0) {
        errors.push(
            "widgets must be a non-empty array of widget release entries.",
        );
        return errors;
    }
    const seenWidgetTypes = new Set();
    const seenContainers = new Set();
    widgets.forEach((entry, index) => {
        const entryErrors = validateWidgetReleaseEntry(entry, {
            descriptorProjectId: projectId,
            registry,
            inventory,
            hostProfile,
            workspaceRoot,
        });
        for (const error of entryErrors) {
            errors.push(`widgets[${index}]: ${error}`);
        }
        if (!isRecord(entry)) {
            return;
        }
        if (isNonEmptyString(entry["widgetType"])) {
            if (seenWidgetTypes.has(entry["widgetType"])) {
                errors.push(
                    `widgets[${index}]: duplicate widgetType "${entry["widgetType"]}".`,
                );
            }
            seenWidgetTypes.add(entry["widgetType"]);
        }
        if (isNonEmptyString(entry["container"])) {
            if (seenContainers.has(entry["container"])) {
                errors.push(
                    `widgets[${index}]: duplicate container "${entry["container"]}".`,
                );
            }
            seenContainers.add(entry["container"]);
        }
    });
    return errors;
}

export function findReleaseDescriptor(releases, projectId, releaseId) {
    return (releases ?? []).find(
        (descriptor) =>
            descriptor.projectId === projectId &&
            descriptor.releaseId === releaseId,
    );
}

export function validateReleaseCompatibility(
    descriptor,
    { registry, inventory, hostProfile, workspaceRoot, fileExists } = {},
) {
    return validateReleaseDescriptor(descriptor, {
        fileName: `${descriptor?.releaseId ?? "missing"}.json`,
        registry,
        inventory,
        hostProfile,
        workspaceRoot,
        fileExists,
    });
}
