import semver from "semver";
import {
    isNonEmptyString,
    isPositiveInteger,
    isRecord,
} from "../../shared/validation/validation.mjs";
import { isApprovedRemoteOrigin } from "../records/host-profile.mjs";
import {
    isStringArray,
    validateCapabilities,
    validateHostCompatibility,
    validateInventoryAlignment,
} from "./widget-contract-rules.mjs";

export const KEBAB_CASE = /^[a-z0-9]+(-[a-z0-9]+)*$/;
export const RELEASE_ID_PATTERN = /^[a-z0-9]+(?:[.-][a-z0-9]+)*$/;
export const CONTAINER_PATTERN = /^[a-z][a-z0-9_]*$/;
export const DIGEST_PATTERN = /^sha256:[a-f0-9]{64}$/;
export const BUILD_COMMIT_PATTERN = /^[a-f0-9]{7,40}$/;
export const ICON_TONES = new Set([
    "neutral",
    "primary",
    "success",
    "warning",
    "danger",
    "info",
    "outline",
]);
export const EVIDENCE_STATUSES = new Set(["passed", "failed"]);

const ENTRY_FIELD_CHECKS = [
    ["name", isNonEmptyString, "name must be a non-empty string."],
    [
        "description",
        (value) => typeof value === "string",
        "description must be a string.",
    ],
    ["category", isNonEmptyString, "category must be a non-empty string."],
    ["tags", isStringArray, "tags must be an array of non-empty strings."],
    ["icon", isNonEmptyString, "icon must be a non-empty string."],
    ["iconTone", (value) => ICON_TONES.has(value), "iconTone is invalid."],
    [
        "defaultCols",
        isPositiveInteger,
        "defaultCols must be a positive integer.",
    ],
    [
        "defaultRows",
        isPositiveInteger,
        "defaultRows must be a positive integer.",
    ],
];

function isValidVersion(value) {
    return typeof value === "string" && semver.valid(value.trim()) !== null;
}

export function findWidgetConflicts(entries) {
    const seen = { widgetType: new Map(), container: new Map() };
    const conflicts = [];
    entries.forEach((entry, index) => {
        if (!isRecord(entry)) {
            return;
        }
        for (const field of ["widgetType", "container"]) {
            const value = entry[field];
            if (!isNonEmptyString(value)) {
                continue;
            }
            if (seen[field].has(value)) {
                conflicts.push({
                    field,
                    value,
                    index,
                    firstIndex: seen[field].get(value),
                });
            } else {
                seen[field].set(value, index);
            }
        }
    });
    return conflicts;
}

function validateFrameConfig(frame) {
    if (!isRecord(frame)) {
        return [
            "frame must be an object with boolean hideHeader and transparentBackground fields.",
        ];
    }
    const errors = Object.keys(frame)
        .filter(
            (key) => key !== "hideHeader" && key !== "transparentBackground",
        )
        .map((key) => `frame.${key} is not a supported frame field.`);
    if (typeof frame["hideHeader"] !== "boolean") {
        errors.push("frame.hideHeader must be a boolean.");
    }
    if (typeof frame["transparentBackground"] !== "boolean") {
        errors.push("frame.transparentBackground must be a boolean.");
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

export function validateWidgetReleaseEntry(
    entry,
    { descriptorProjectId, registry, inventory, hostProfile } = {},
) {
    if (!isRecord(entry)) {
        return ["Widget release entry must be a JSON object."];
    }
    const errors = [];
    const widgetType = entry["widgetType"];
    const container = entry["container"];
    const projectId = entry["projectId"];
    const version = entry["version"];
    const label =
        isNonEmptyString(widgetType) && isNonEmptyString(version)
            ? `${widgetType}@${version}`
            : "widget entry";
    const prefixed = (message) => `${label}: ${message}`;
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
    for (const [field, isValid, message] of ENTRY_FIELD_CHECKS) {
        if (!isValid(entry[field])) {
            errors.push(prefixed(message));
        }
    }
    errors.push(...validateCapabilities(entry).map(prefixed));
    errors.push(...validateHostCompatibility(entry, hostProfile).map(prefixed));
    if (!isPositiveInteger(entry["stateSchemaVersion"])) {
        errors.push(prefixed("stateSchemaVersion must be a positive integer."));
    }
    errors.push(...validateFrameConfig(entry["frame"]).map(prefixed));
    errors.push(
        ...validateInventoryAlignment(entry, {
            projectId,
            widgetType,
            container,
            registry,
            inventory,
        }).map(prefixed),
    );
    return errors;
}
