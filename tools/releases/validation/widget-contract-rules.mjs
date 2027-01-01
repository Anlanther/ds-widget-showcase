import semver from "semver";
import { isNonEmptyString, isRecord } from "../../shared/validation/validation.mjs";

function isValidRange(range) {
    return (
        typeof range === "string" &&
        range.trim().length > 0 &&
        semver.validRange(range) !== null
    );
}

function satisfyVersion(version, range) {
    return semver.satisfies(version, range);
}

export function isStringArray(value) {
    return Array.isArray(value) && value.every(isNonEmptyString);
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

export function validateCapabilities(entry) {
    const errors = [];
    if (!isStringArray(entry["publishes"])) {
        errors.push("publishes must be an array of message wire values.");
    }
    if (!isStringArray(entry["subscribes"])) {
        errors.push("subscribes must be an array of message wire values.");
    }
    return errors;
}

export function validateHostCompatibility(entry, hostProfile) {
    const errors = [];
    if (!isValidRange(entry["hostContractRange"])) {
        errors.push("hostContractRange must declare a valid semver range.");
    } else if (hostProfile) {
        try {
            if (
                !satisfyVersion(
                    hostProfile.hostContractVersion,
                    entry["hostContractRange"],
                )
            ) {
                errors.push(
                    `hostContractRange "${entry["hostContractRange"]}" does not support host contract "${hostProfile.hostContractVersion}".`,
                );
            }
        } catch (error) {
            errors.push(
                `hostContractRange is invalid: ${error instanceof Error ? error.message : String(error)}`,
            );
        }
    }
    if (hostProfile) {
        errors.push(
            ...validateRequiredSingletons(
                entry["requiredSingletons"],
                hostProfile,
            ),
        );
    } else if (
        !isRecord(entry["requiredSingletons"]) ||
        Object.keys(entry["requiredSingletons"]).length === 0
    ) {
        errors.push(
            "requiredSingletons must map shared runtime packages to semver ranges.",
        );
    }
    return errors;
}

function sameStringList(first, second) {
    return (
        Array.isArray(first) &&
        Array.isArray(second) &&
        first.length === second.length &&
        first.every((value, index) => value === second[index])
    );
}

function sameFrameConfig(first, second) {
    return (
        isRecord(first) &&
        isRecord(second) &&
        first["hideHeader"] === second["hideHeader"] &&
        first["transparentBackground"] === second["transparentBackground"]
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
    if (!sameFrameConfig(metadata.frame, entry["frame"])) {
        errors.push("widget entry frame must match widget metadata.");
    }
    return errors;
}

export function validateInventoryAlignment(
    entry,
    { projectId, widgetType, container, registry, inventory },
) {
    const errors = [];
    if (isNonEmptyString(projectId) && registry && !registry.has(projectId)) {
        errors.push(
            `projectId "${projectId}" is not registered in configuration/projects.`,
        );
    }
    if (inventory && isNonEmptyString(widgetType)) {
        const widget = inventory.widgets.find(
            (candidate) => candidate.metadata.type === widgetType,
        );
        if (!widget) {
            errors.push(
                `widgetType "${widgetType}" is not in the workspace widget inventory.`,
            );
        } else {
            if (widget.container !== container) {
                errors.push(
                    `container must match the inventory container "${widget.container}".`,
                );
            }
            if (widget.projectId !== projectId) {
                errors.push(
                    `projectId must match the widget inventory owner "${widget.projectId}".`,
                );
            }
            errors.push(...compareWithInventoryMetadata(entry, widget));
        }
        const knownMessages = new Set(inventory.messageWireValues ?? []);
        for (const message of [
            ...(Array.isArray(entry["publishes"]) ? entry["publishes"] : []),
            ...(Array.isArray(entry["subscribes"]) ? entry["subscribes"] : []),
        ]) {
            if (!knownMessages.has(message)) {
                errors.push(
                    `message "${message}" is not in the interop message catalog.`,
                );
            }
        }
    }
    return errors;
}
