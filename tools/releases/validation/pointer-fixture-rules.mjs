import { isNonEmptyString, isPositiveInteger, isRecord } from "../../shared/validation/validation.mjs";
import { KEBAB_CASE } from "./release-constants.mjs";
import {
    findReleaseDescriptor,
    validateReleaseDescriptor,
} from "./release-descriptor-rules.mjs";

export function validatePointerFixture(
    fixture,
    {
        fileName,
        environment,
        registry,
        releases,
        inventory,
        hostProfile,
        workspaceRoot,
        fileExists,
    } = {},
) {
    const errors = [];
    if (!isRecord(fixture)) {
        return ["Release pointer fixture must be a JSON object."];
    }
    if (fixture["schemaVersion"] !== 1) {
        errors.push("schemaVersion must be 1.");
    }
    const fixtureEnvironment = fixture["environment"];
    if (!isNonEmptyString(fixtureEnvironment)) {
        errors.push("environment must be a non-empty string.");
    } else if (environment && fixtureEnvironment !== environment) {
        errors.push(`environment must match "${environment}".`);
    }
    if (fileName && fileName !== "pointers.json") {
        errors.push("fileName must be pointers.json.");
    }
    const pointers = fixture["pointers"];
    if (!Array.isArray(pointers)) {
        errors.push("pointers must be an array.");
        return errors;
    }
    const seenProjects = new Set();
    const activeWidgetTypes = new Map();
    const activeContainers = new Map();
    pointers.forEach((pointer, index) => {
        const label = `pointers[${index}]`;
        if (!isRecord(pointer)) {
            errors.push(`${label} must be an object.`);
            return;
        }
        const projectId = pointer["projectId"];
        const releaseId = pointer["releaseId"];
        if (!isNonEmptyString(projectId) || !KEBAB_CASE.test(projectId)) {
            errors.push(`${label}.projectId must be a kebab-case string.`);
        } else {
            if (seenProjects.has(projectId)) {
                errors.push(
                    `${label}: duplicate pointer for project "${projectId}".`,
                );
            }
            seenProjects.add(projectId);
            const record = registry?.get(projectId);
            if (registry && !record) {
                errors.push(
                    `${label}.projectId "${projectId}" is not registered.`,
                );
            } else if (
                record &&
                environment &&
                !record.supportedEnvironments.includes(environment)
            ) {
                errors.push(
                    `${label}: project "${projectId}" does not support environment "${environment}".`,
                );
            }
        }
        if (!isNonEmptyString(releaseId)) {
            errors.push(`${label}.releaseId must be a non-empty string.`);
        }
        const descriptor =
            isNonEmptyString(projectId) && isNonEmptyString(releaseId)
                ? findReleaseDescriptor(releases, projectId, releaseId)
                : undefined;
        if (!descriptor) {
            errors.push(
                `${label}: release "${releaseId}" for project "${projectId}" does not exist in configuration/releases.`,
            );
        } else {
            const descriptorErrors = validateReleaseDescriptor(descriptor, {
                fileName: `${descriptor.releaseId}.json`,
                registry,
                inventory,
                hostProfile,
                workspaceRoot,
                fileExists,
            });
            for (const error of descriptorErrors) {
                errors.push(`${label}: ${error}`);
            }
            for (const widget of descriptor.widgets ?? []) {
                if (isNonEmptyString(widget["widgetType"])) {
                    if (activeWidgetTypes.has(widget["widgetType"])) {
                        errors.push(
                            `${label}: widget type "${widget["widgetType"]}" is also provided by project "${activeWidgetTypes.get(widget["widgetType"])}".`,
                        );
                    } else {
                        activeWidgetTypes.set(widget["widgetType"], projectId);
                    }
                }
                if (isNonEmptyString(widget["container"])) {
                    if (activeContainers.has(widget["container"])) {
                        errors.push(
                            `${label}: container "${widget["container"]}" is also provided by project "${activeContainers.get(widget["container"])}".`,
                        );
                    } else {
                        activeContainers.set(widget["container"], projectId);
                    }
                }
            }
        }
        if (!isPositiveInteger(pointer["revision"])) {
            errors.push(`${label}.revision must be a positive integer.`);
        }
        const previousReleaseId = pointer["previousReleaseId"];
        if (
            previousReleaseId !== null &&
            previousReleaseId !== undefined &&
            (!isNonEmptyString(previousReleaseId) ||
                (isNonEmptyString(projectId) &&
                    !findReleaseDescriptor(
                        releases,
                        projectId,
                        previousReleaseId,
                    )))
        ) {
            errors.push(
                `${label}.previousReleaseId must name an existing release for project "${projectId}".`,
            );
        }
        if (!isNonEmptyString(pointer["updatedAt"])) {
            errors.push(`${label}.updatedAt must be a non-empty timestamp.`);
        }
        if (!isNonEmptyString(pointer["updatedBy"])) {
            errors.push(`${label}.updatedBy must be a non-empty identifier.`);
        }
        if (
            pointer["reason"] !== undefined &&
            typeof pointer["reason"] !== "string"
        ) {
            errors.push(`${label}.reason must be a string when present.`);
        }
    });
    if (environment && registry) {
        for (const record of registry.values()) {
            const hasRelease = (releases ?? []).some(
                (descriptor) => descriptor.projectId === record.projectId,
            );
            if (
                hasRelease &&
                record.supportedEnvironments.includes(environment) &&
                !seenProjects.has(record.projectId)
            ) {
                errors.push(
                    `environment "${environment}" is missing a pointer fixture for project "${record.projectId}".`,
                );
            }
        }
    }
    return errors;
}
