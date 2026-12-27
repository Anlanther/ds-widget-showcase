import {
    isNonEmptyString,
    isRecord,
} from "../../shared/validation/validation.mjs";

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
