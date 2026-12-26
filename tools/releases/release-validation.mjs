import fs from "node:fs";
import path from "node:path";
import {
    isNonEmptyString,
    isPositiveInteger,
    isRecord,
} from "../projects/validation-primitives.mjs";
import { listIntegrationSuitePaths } from "../projects/project-registry.mjs";
import { isApprovedRemoteOrigin } from "./host-profile.mjs";
import { isValidRange, isValidVersion, satisfyVersion } from "./semver.mjs";

const KEBAB_CASE = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const RELEASE_ID_PATTERN = /^[a-z0-9]+(?:[.-][a-z0-9]+)*$/;
const CONTAINER_PATTERN = /^[a-z][a-z0-9_]*$/;
const DIGEST_PATTERN = /^sha256:[a-f0-9]{64}$/;
const BUILD_COMMIT_PATTERN = /^[a-f0-9]{7,40}$/;
const ICON_TONES = new Set([
    "neutral",
    "primary",
    "success",
    "warning",
    "danger",
    "info",
    "outline",
]);
const EVIDENCE_STATUSES = new Set(["passed", "failed"]);

function isStringArray(value) {
    return Array.isArray(value) && value.every(isNonEmptyString);
}

function sameStringList(first, second) {
    return (
        Array.isArray(first) &&
        Array.isArray(second) &&
        first.length === second.length &&
        first.every((value, index) => value === second[index])
    );
}

function sameStringRecord(first, second) {
    if (!isRecord(first) || !isRecord(second)) {
        return false;
    }
    const firstKeys = Object.keys(first).sort();
    const secondKeys = Object.keys(second).sort();
    return (
        firstKeys.length === secondKeys.length &&
        firstKeys.every(
            (key, index) =>
                key === secondKeys[index] && first[key] === second[key],
        )
    );
}

function validateRequiredSingletons(requiredSingletons, hostProfile) {
    const errors = [];
    if (
        !isRecord(requiredSingletons) ||
        Object.keys(requiredSingletons).length === 0
    ) {
        return [
            "requiredSingletons must map shared runtime packages to semver ranges.",
        ];
    }
    const hostSingletons = hostProfile.singletons ?? {};
    for (const [packageName, range] of Object.entries(requiredSingletons)) {
        if (!isNonEmptyString(packageName) || !isValidRange(range)) {
            errors.push(
                `requiredSingletons.${packageName} must declare a valid semver range.`,
            );
            continue;
        }
        const hostVersion = hostSingletons[packageName];
        if (!isNonEmptyString(hostVersion)) {
            errors.push(
                `requiredSingletons.${packageName} is not provided by the host runtime profile.`,
            );
            continue;
        }
        try {
            if (!satisfyVersion(hostVersion, range)) {
                errors.push(
                    `requiredSingletons.${packageName} requires "${range}", but the host provides "${hostVersion}".`,
                );
            }
        } catch (error) {
            errors.push(
                `requiredSingletons.${packageName} has an invalid range: ${error instanceof Error ? error.message : String(error)}`,
            );
        }
    }
    return errors;
}

function validateRemoteEntry(entry, hostProfile) {
    const errors = [];
    let parsed;
    try {
        parsed = new URL(entry["remoteEntry"]);
    } catch {
        return ["remoteEntry must be an absolute URL."];
    }
    if (!isApprovedRemoteOrigin(entry["remoteEntry"], hostProfile)) {
        errors.push(
            `remoteEntry origin "${parsed.origin}" is not in the approved remote origins.`,
        );
    }
    if (parsed.search || parsed.hash) {
        errors.push(
            "remoteEntry must not contain query parameters or fragments.",
        );
    }
    const expectedPath = `/releases/widgets/${entry["projectId"]}/${entry["widgetType"]}/${entry["version"]}/remoteEntry.js`;
    if (parsed.pathname !== expectedPath) {
        errors.push(
            `remoteEntry path must be "${expectedPath}" for an immutable release asset.`,
        );
    }
    return errors;
}

function compareWithInventoryMetadata(entry, widget) {
    const errors = [];
    const metadata = widget.metadata;
    const checks = [
        ["name", metadata.name, entry["name"]],
        ["description", metadata.description, entry["description"]],
        ["category", metadata.category, entry["category"]],
        ["icon", metadata.icon, entry["icon"]],
        ["iconTone", metadata.iconTone, entry["iconTone"]],
        ["defaultCols", metadata.defaultCols, entry["defaultCols"]],
        ["defaultRows", metadata.defaultRows, entry["defaultRows"]],
        [
            "hostContractRange",
            metadata.hostContractRange,
            entry["hostContractRange"],
        ],
        [
            "stateSchemaVersion",
            metadata.stateSchemaVersion,
            entry["stateSchemaVersion"],
        ],
    ];
    for (const [field, sourceValue, releaseValue] of checks) {
        if (sourceValue !== releaseValue) {
            errors.push(
                `widget entry ${field} must match widget metadata (${JSON.stringify(sourceValue)}).`,
            );
        }
    }
    if (!sameStringList(metadata.tags, entry["tags"])) {
        errors.push("widget entry tags must match widget metadata.");
    }
    if (!sameStringList(metadata.publishes, entry["publishes"])) {
        errors.push("widget entry publishes must match widget metadata.");
    }
    if (!sameStringList(metadata.subscribes, entry["subscribes"])) {
        errors.push("widget entry subscribes must match widget metadata.");
    }
    if (
        !sameStringRecord(
            metadata.requiredSingletons,
            entry["requiredSingletons"],
        )
    ) {
        errors.push(
            "widget entry requiredSingletons must match widget metadata.",
        );
    }
    return errors;
}

export function validateWidgetReleaseEntry(
    entry,
    {
        descriptorProjectId,
        registry,
        inventory,
        hostProfile,
        workspaceRoot,
    } = {},
) {
    const errors = [];
    if (!isRecord(entry)) {
        return ["Widget release entry must be a JSON object."];
    }
    const label =
        isNonEmptyString(entry["widgetType"]) &&
        isNonEmptyString(entry["version"])
            ? `${entry["widgetType"]}@${entry["version"]}`
            : "widget entry";
    const prefixed = (message) => `${label}: ${message}`;
    const widgetType = entry["widgetType"];
    const container = entry["container"];
    const projectId = entry["projectId"];
    const version = entry["version"];
    if (!isNonEmptyString(widgetType) || !KEBAB_CASE.test(widgetType)) {
        errors.push(prefixed("widgetType must be a kebab-case string."));
    }
    if (!isNonEmptyString(container) || !CONTAINER_PATTERN.test(container)) {
        errors.push(prefixed("container must be a federation container name."));
    }
    if (!isNonEmptyString(projectId) || !KEBAB_CASE.test(projectId)) {
        errors.push(prefixed("projectId must be a kebab-case string."));
    } else if (descriptorProjectId && projectId !== descriptorProjectId) {
        errors.push(
            prefixed(
                `projectId must match the release descriptor projectId "${descriptorProjectId}".`,
            ),
        );
    }
    if (!isValidVersion(version)) {
        errors.push(prefixed("version must be a semver version."));
    }
    if (
        !isNonEmptyString(entry["remoteEntry"]) ||
        !entry["remoteEntry"].startsWith("http")
    ) {
        errors.push(prefixed("remoteEntry must be an absolute HTTP URL."));
    } else if (
        hostProfile &&
        isNonEmptyString(projectId) &&
        isNonEmptyString(widgetType) &&
        isValidVersion(version)
    ) {
        errors.push(...validateRemoteEntry(entry, hostProfile).map(prefixed));
    }
    if (
        !isNonEmptyString(entry["digest"]) ||
        !DIGEST_PATTERN.test(entry["digest"])
    ) {
        errors.push(prefixed("digest must use the sha256:<hex> format."));
    }
    if (!isNonEmptyString(entry["name"])) {
        errors.push(prefixed("name must be a non-empty string."));
    }
    if (typeof entry["description"] !== "string") {
        errors.push(prefixed("description must be a string."));
    }
    if (!isNonEmptyString(entry["category"])) {
        errors.push(prefixed("category must be a non-empty string."));
    }
    if (!isStringArray(entry["tags"])) {
        errors.push(prefixed("tags must be an array of non-empty strings."));
    }
    if (!isNonEmptyString(entry["icon"])) {
        errors.push(prefixed("icon must be a non-empty string."));
    }
    if (!ICON_TONES.has(entry["iconTone"])) {
        errors.push(prefixed("iconTone is invalid."));
    }
    if (!isPositiveInteger(entry["defaultCols"])) {
        errors.push(prefixed("defaultCols must be a positive integer."));
    }
    if (!isPositiveInteger(entry["defaultRows"])) {
        errors.push(prefixed("defaultRows must be a positive integer."));
    }
    if (!isStringArray(entry["publishes"])) {
        errors.push(
            prefixed("publishes must be an array of message wire values."),
        );
    }
    if (!isStringArray(entry["subscribes"])) {
        errors.push(
            prefixed("subscribes must be an array of message wire values."),
        );
    }
    if (!isValidRange(entry["hostContractRange"])) {
        errors.push(
            prefixed("hostContractRange must declare a valid semver range."),
        );
    } else if (hostProfile) {
        try {
            if (
                !satisfyVersion(
                    hostProfile.hostContractVersion,
                    entry["hostContractRange"],
                )
            ) {
                errors.push(
                    prefixed(
                        `hostContractRange "${entry["hostContractRange"]}" does not support host contract "${hostProfile.hostContractVersion}".`,
                    ),
                );
            }
        } catch (error) {
            errors.push(
                prefixed(
                    `hostContractRange is invalid: ${error instanceof Error ? error.message : String(error)}`,
                ),
            );
        }
    }
    if (hostProfile) {
        errors.push(
            ...validateRequiredSingletons(
                entry["requiredSingletons"],
                hostProfile,
            ).map(prefixed),
        );
    } else if (
        !isRecord(entry["requiredSingletons"]) ||
        Object.keys(entry["requiredSingletons"]).length === 0
    ) {
        errors.push(
            prefixed(
                "requiredSingletons must map shared runtime packages to semver ranges.",
            ),
        );
    }
    if (!isPositiveInteger(entry["stateSchemaVersion"])) {
        errors.push(prefixed("stateSchemaVersion must be a positive integer."));
    }

    if (isNonEmptyString(projectId) && registry && !registry.has(projectId)) {
        errors.push(
            prefixed(
                `projectId "${projectId}" is not registered in configuration/projects.`,
            ),
        );
    }
    if (inventory && isNonEmptyString(widgetType)) {
        const widget = inventory.widgets.find(
            (candidate) => candidate.metadata.type === widgetType,
        );
        if (!widget) {
            errors.push(
                prefixed(
                    `widgetType "${widgetType}" is not in the workspace widget inventory.`,
                ),
            );
        } else {
            if (widget.container !== container) {
                errors.push(
                    prefixed(
                        `container must match the inventory container "${widget.container}".`,
                    ),
                );
            }
            if (widget.projectId !== projectId) {
                errors.push(
                    prefixed(
                        `projectId must match the widget inventory owner "${widget.projectId}".`,
                    ),
                );
            }
            errors.push(
                ...compareWithInventoryMetadata(entry, widget).map(prefixed),
            );
        }
        const knownMessages = new Set(inventory.messageWireValues ?? []);
        for (const message of [
            ...(Array.isArray(entry["publishes"]) ? entry["publishes"] : []),
            ...(Array.isArray(entry["subscribes"]) ? entry["subscribes"] : []),
        ]) {
            if (!knownMessages.has(message)) {
                errors.push(
                    prefixed(
                        `message "${message}" is not in the interop message catalog.`,
                    ),
                );
            }
        }
    }
    void workspaceRoot;
    return errors;
}

export function validateTestEvidence(
    evidence,
    { registryRecord, workspaceRoot },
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
                !fs.existsSync(path.join(workspaceRoot, item["suite"]))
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
    { fileName, registry, inventory, hostProfile, workspaceRoot } = {},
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
    { registry, inventory, hostProfile, workspaceRoot } = {},
) {
    return validateReleaseDescriptor(descriptor, {
        fileName: `${descriptor?.releaseId ?? "missing"}.json`,
        registry,
        inventory,
        hostProfile,
        workspaceRoot,
    });
}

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
